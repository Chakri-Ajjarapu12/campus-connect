import { UserRole } from '@campusconnect/shared';
import { UserEntityWithRoles, RefreshTokenRecord } from '../../types/auth';

export interface CreateUserData {
  email: string;
  passwordHash: string;
  firstName: string;
  lastName: string;
  universityName?: string;
  initialRole: UserRole;
}

export interface SaveRefreshTokenData {
  userId: string;
  tokenHash: string;
  familyId: string;
  expiresAt: Date;
  ipAddress?: string;
  userAgent?: string;
}

export interface IAuthRepository {
  findUserByEmail(email: string): Promise<UserEntityWithRoles | null>;
  findUserById(id: string): Promise<UserEntityWithRoles | null>;
  createUser(data: CreateUserData): Promise<UserEntityWithRoles>;
  saveRefreshToken(data: SaveRefreshTokenData): Promise<void>;
  findRefreshToken(tokenHash: string): Promise<RefreshTokenRecord | null>;
  revokeRefreshToken(id: string): Promise<void>;
  revokeTokenFamily(familyId: string): Promise<void>;
  revokeAllUserRefreshTokens(userId: string): Promise<void>;
  setEmailVerificationToken(userId: string, tokenHash: string, expiresAt?: Date): Promise<void>;
  findUserByVerificationToken(tokenHash: string): Promise<UserEntityWithRoles | null>;
  markEmailAsVerified(userId: string): Promise<void>;
  setPasswordResetToken(userId: string, tokenHash: string, expiresAt: Date): Promise<void>;
  findUserByPasswordResetToken(tokenHash: string): Promise<UserEntityWithRoles | null>;
  updatePasswordAndClearResetToken(userId: string, passwordHash: string): Promise<void>;
  assignUserRole(userId: string, role: UserRole): Promise<void>;
  updateLastLogin(userId: string): Promise<void>;
}
