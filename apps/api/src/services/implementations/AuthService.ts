import { RegisterDTO, LoginDTO, AuthUserDTO, UserRole } from '@campusconnect/shared';
import { IAuthService, AuthSessionResult, RefreshSessionResult } from '../contracts/IAuthService';
import { IAuthRepository } from '../../repositories/contracts/IAuthRepository';
import { resolveAuthRepository } from '../../repositories';
import { IEmailService, defaultEmailService } from '../email/EmailService';
import {
  hashPassword,
  comparePassword,
  generateSecureToken,
  hashToken,
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from '../../utils/crypto';
import {
  ValidationError,
  UnauthorizedError,
  ForbiddenError,
  ConflictError,
  NotFoundError,
} from '../../errors/AppError';
import { UserEntityWithRoles } from '../../types/auth';
import { RequestContext } from '../../types';

export class AuthService implements IAuthService {
  private readonly authRepo: IAuthRepository;
  private readonly emailService: IEmailService;

  constructor(
    authRepo: IAuthRepository = resolveAuthRepository(),
    emailService: IEmailService = defaultEmailService,
  ) {
    this.authRepo = authRepo;
    this.emailService = emailService;
  }

  private mapToAuthUserDTO(user: UserEntityWithRoles, activeRoleOverride?: UserRole): AuthUserDTO {
    const roleNames = user.roles.map((r) => r.role.name as UserRole);
    const activeRole =
      activeRoleOverride ||
      (roleNames.includes(UserRole.WORK_SEEKER) ? UserRole.WORK_SEEKER : roleNames[0]) ||
      UserRole.WORK_SEEKER;

    return {
      id: user.id,
      email: user.email,
      firstName: user.profile?.firstName || '',
      lastName: user.profile?.lastName || '',
      roles: roleNames,
      activeRole,
      isEmailVerified: user.isEmailVerified,
      isStudentVerified: user.profile?.isStudentVerified ?? false,
      universityName: user.profile?.universityName || undefined,
      avatarUrl: user.profile?.avatarUrl || undefined,
      status: user.status,
    };
  }

  async register(input: RegisterDTO, context?: RequestContext): Promise<AuthSessionResult> {
    // 1. Password confirmation check
    if (input.password !== input.confirmPassword) {
      throw new ValidationError('Passwords do not match', [
        { field: 'confirmPassword', message: 'Passwords must match' },
      ]);
    }

    // 2. Terms acceptance check
    if (!input.termsAccepted) {
      throw new ValidationError('Terms and conditions must be accepted', [
        { field: 'termsAccepted', message: 'You must accept the terms of service' },
      ]);
    }

    // 3. Prohibit public ADMIN role registration
    if (input.role === UserRole.ADMIN) {
      throw new ForbiddenError('Administrator accounts cannot be created via public registration');
    }

    const assignedRole =
      input.role === UserRole.TASK_PROVIDER ? UserRole.TASK_PROVIDER : UserRole.WORK_SEEKER;

    // 4. Check for duplicate email
    const existing = await this.authRepo.findUserByEmail(input.email);
    if (existing) {
      throw new ConflictError('An account with this email address already exists');
    }

    // 5. Hash password with bcrypt
    const passwordHash = await hashPassword(input.password);

    // 6. Create user record
    const user = await this.authRepo.createUser({
      email: input.email,
      passwordHash,
      firstName: input.firstName,
      lastName: input.lastName,
      universityName: input.universityName,
      initialRole: assignedRole,
    });

    // 7. Generate email verification token & hash for DB storage (24-hour expiration)
    const verificationToken = generateSecureToken(32);
    const verificationTokenHash = hashToken(verificationToken);
    const verificationExpiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
    await this.authRepo.setEmailVerificationToken(
      user.id,
      verificationTokenHash,
      verificationExpiresAt,
    );

    // 8. Dispatch development verification email
    await this.emailService.sendVerificationEmail(user.email, verificationToken);

    // 9. Generate access & refresh tokens
    const authUser = this.mapToAuthUserDTO(user, assignedRole);
    const accessToken = signAccessToken({
      userId: user.id,
      email: user.email,
      roles: authUser.roles,
      activeRole: assignedRole,
    });

    const { token: rawRefreshToken, familyId } = signRefreshToken({
      userId: user.id,
      email: user.email,
      roles: authUser.roles,
      activeRole: assignedRole,
    });

    // 10. Store hashed refresh token in database (7-day validity)
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    await this.authRepo.saveRefreshToken({
      userId: user.id,
      tokenHash: hashToken(rawRefreshToken),
      familyId,
      expiresAt,
      ipAddress: context?.clientIp,
      userAgent: context?.userAgent,
    });

    return {
      user: authUser,
      accessToken,
      rawRefreshToken,
    };
  }

  async login(input: LoginDTO, context?: RequestContext): Promise<AuthSessionResult> {
    const user = await this.authRepo.findUserByEmail(input.email);
    if (!user) {
      throw new UnauthorizedError('Invalid email or password', 'INVALID_CREDENTIALS');
    }

    // Compare bcrypt password hash
    const isMatch = await comparePassword(input.password, user.passwordHash);
    if (!isMatch) {
      throw new UnauthorizedError('Invalid email or password', 'INVALID_CREDENTIALS');
    }

    // Verify account status
    if (user.status === 'SUSPENDED') {
      throw new ForbiddenError('Your account has been suspended. Please contact administration.');
    }
    if (user.status === 'DEACTIVATED') {
      throw new ForbiddenError('Your account has been deactivated.');
    }

    await this.authRepo.updateLastLogin(user.id);

    const authUser = this.mapToAuthUserDTO(user);
    const accessToken = signAccessToken({
      userId: user.id,
      email: user.email,
      roles: authUser.roles,
      activeRole: authUser.activeRole,
    });

    const { token: rawRefreshToken, familyId } = signRefreshToken({
      userId: user.id,
      email: user.email,
      roles: authUser.roles,
      activeRole: authUser.activeRole,
    });

    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    await this.authRepo.saveRefreshToken({
      userId: user.id,
      tokenHash: hashToken(rawRefreshToken),
      familyId,
      expiresAt,
      ipAddress: context?.clientIp,
      userAgent: context?.userAgent,
    });

    return {
      user: authUser,
      accessToken,
      rawRefreshToken,
    };
  }

  async refreshToken(
    rawRefreshToken: string,
    context?: RequestContext,
  ): Promise<RefreshSessionResult> {
    if (!rawRefreshToken) {
      throw new UnauthorizedError('Refresh token required', 'REFRESH_TOKEN_REQUIRED');
    }

    // 1. Verify JWT signature & structure
    const decoded = verifyRefreshToken(rawRefreshToken);
    const tokenHash = hashToken(rawRefreshToken);

    // 2. Locate token in DB
    const record = await this.authRepo.findRefreshToken(tokenHash);

    // 3. Detect token reuse or nonexistent token -> revoke whole family
    if (!record || record.isRevoked) {
      if (decoded.familyId) {
        await this.authRepo.revokeTokenFamily(decoded.familyId);
      }
      throw new UnauthorizedError('Refresh token has been revoked or invalidated', 'TOKEN_REVOKED');
    }

    // 4. Check expiration
    if (new Date() > record.expiresAt) {
      throw new UnauthorizedError('Refresh token has expired', 'TOKEN_EXPIRED');
    }

    // 5. Revoke current token (rotation)
    await this.authRepo.revokeRefreshToken(record.id);

    // 6. Fetch user
    const user = await this.authRepo.findUserById(record.userId);
    if (!user) {
      throw new UnauthorizedError('User account not found', 'USER_NOT_FOUND');
    }

    const authUser = this.mapToAuthUserDTO(user);

    // 7. Generate new token pair in the same family
    const accessToken = signAccessToken({
      userId: user.id,
      email: user.email,
      roles: authUser.roles,
      activeRole: authUser.activeRole,
    });

    const { token: newRefreshToken } = signRefreshToken(
      {
        userId: user.id,
        email: user.email,
        roles: authUser.roles,
        activeRole: authUser.activeRole,
      },
      record.familyId,
    );

    const newExpiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    await this.authRepo.saveRefreshToken({
      userId: user.id,
      tokenHash: hashToken(newRefreshToken),
      familyId: record.familyId,
      expiresAt: newExpiresAt,
      ipAddress: context?.clientIp,
      userAgent: context?.userAgent,
    });

    return {
      accessToken,
      newRefreshToken,
      user: authUser,
    };
  }

  async logout(rawRefreshToken: string): Promise<void> {
    if (!rawRefreshToken) return;
    try {
      const tokenHash = hashToken(rawRefreshToken);
      const record = await this.authRepo.findRefreshToken(tokenHash);
      if (record) {
        await this.authRepo.revokeRefreshToken(record.id);
      }
    } catch {
      // Safe exit on malformed tokens
    }
  }

  async verifyEmail(token: string): Promise<{ success: boolean; message: string }> {
    if (!token || token.trim().length === 0) {
      throw new ValidationError('Verification token is required');
    }

    const tokenHash = hashToken(token.trim());
    const user = await this.authRepo.findUserByVerificationToken(tokenHash);

    if (!user) {
      throw new ValidationError('Invalid or expired verification token');
    }

    await this.authRepo.markEmailAsVerified(user.id);

    // Security check: ensure email verification does not accidentally reactivate suspended or deactivated accounts
    if (user.status === 'SUSPENDED') {
      return {
        success: true,
        message: 'Email address has been verified. Note: This account remains suspended.',
      };
    }

    if (user.status === 'DEACTIVATED') {
      return {
        success: true,
        message: 'Email address has been verified. Note: This account remains deactivated.',
      };
    }

    return {
      success: true,
      message: 'Email address has been successfully verified.',
    };
  }

  async resendVerification(email: string): Promise<{ success: boolean; message: string }> {
    const user = await this.authRepo.findUserByEmail(email);

    if (user && !user.isEmailVerified) {
      const verificationToken = generateSecureToken(32);
      const tokenHash = hashToken(verificationToken);
      const verificationExpiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
      await this.authRepo.setEmailVerificationToken(user.id, tokenHash, verificationExpiresAt);
      await this.emailService.sendVerificationEmail(user.email, verificationToken);
    }

    // Generic response prevents email enumeration
    return {
      success: true,
      message: 'If your account is registered and unverified, a verification link has been sent.',
    };
  }

  async forgotPassword(email: string): Promise<{ success: boolean; message: string }> {
    const user = await this.authRepo.findUserByEmail(email);

    if (user) {
      const resetToken = generateSecureToken(32);
      const tokenHash = hashToken(resetToken);
      const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour validity

      await this.authRepo.setPasswordResetToken(user.id, tokenHash, expiresAt);
      await this.emailService.sendPasswordResetEmail(user.email, resetToken);
    }

    // Generic response prevents account discovery
    return {
      success: true,
      message: 'If an account exists with that email address, a password reset link has been sent.',
    };
  }

  async resetPassword(
    token: string,
    newPassword: string,
  ): Promise<{ success: boolean; message: string }> {
    if (!token || token.trim().length === 0) {
      throw new ValidationError('Password reset token is required');
    }

    const tokenHash = hashToken(token.trim());
    const user = await this.authRepo.findUserByPasswordResetToken(tokenHash);

    if (!user || !user.passwordResetExpiresAt) {
      throw new ValidationError('Invalid or expired password reset token');
    }

    if (new Date() > user.passwordResetExpiresAt) {
      throw new ValidationError('Password reset token has expired');
    }

    const passwordHash = await hashPassword(newPassword);
    await this.authRepo.updatePasswordAndClearResetToken(user.id, passwordHash);

    // Revoke all existing sessions upon password reset (security requirement)
    await this.authRepo.revokeAllUserRefreshTokens(user.id);

    return {
      success: true,
      message: 'Password has been successfully reset. Please sign in with your new credentials.',
    };
  }

  async selectRole(userId: string, role: UserRole): Promise<AuthUserDTO> {
    if (role === UserRole.ADMIN) {
      throw new ForbiddenError('Cannot switch to administrative role');
    }

    const user = await this.authRepo.findUserById(userId);
    if (!user) {
      throw new NotFoundError('User account not found');
    }

    await this.authRepo.assignUserRole(userId, role);
    const updatedUser = await this.authRepo.findUserById(userId);

    return this.mapToAuthUserDTO(updatedUser || user, role);
  }

  async getCurrentUser(userId: string): Promise<AuthUserDTO> {
    const user = await this.authRepo.findUserById(userId);
    if (!user) {
      throw new NotFoundError('User account not found');
    }
    return this.mapToAuthUserDTO(user);
  }
}

export const defaultAuthService = new AuthService();
