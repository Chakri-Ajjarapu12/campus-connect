import crypto from 'crypto';
import {
  IAuthRepository,
  CreateUserData,
  SaveRefreshTokenData,
} from '../contracts/IAuthRepository';
import { UserEntityWithRoles, RefreshTokenRecord } from '../../types/auth';
import { UserRole } from '@campusconnect/shared';
import { NotFoundError } from '../../errors/AppError';

export class InMemoryAuthRepository implements IAuthRepository {
  private readonly memoryUsers = new Map<string, UserEntityWithRoles>();
  private readonly memoryRefreshTokens = new Map<string, RefreshTokenRecord>();

  async findUserByEmail(email: string): Promise<UserEntityWithRoles | null> {
    const normalizedEmail = email.trim().toLowerCase();
    for (const u of this.memoryUsers.values()) {
      if (u.email.toLowerCase() === normalizedEmail && !u.deletedAt) {
        return u;
      }
    }
    return null;
  }

  async findUserById(id: string): Promise<UserEntityWithRoles | null> {
    return this.memoryUsers.get(id) || null;
  }

  async createUser(data: CreateUserData): Promise<UserEntityWithRoles> {
    const userId = crypto.randomUUID();
    const normalizedEmail = data.email.trim().toLowerCase();
    const now = new Date();

    const newUser: UserEntityWithRoles = {
      id: userId,
      email: normalizedEmail,
      passwordHash: data.passwordHash,
      status: 'PENDING_VERIFICATION',
      isEmailVerified: false,
      createdAt: now,
      updatedAt: now,
      profile: {
        firstName: data.firstName.trim(),
        lastName: data.lastName.trim(),
        universityName: data.universityName?.trim() || null,
        avatarUrl: null,
        isStudentVerified: false,
      },
      roles: [
        {
          role: {
            name: data.initialRole,
          },
        },
      ],
    };

    this.memoryUsers.set(userId, newUser);
    return newUser;
  }

  async saveRefreshToken(data: SaveRefreshTokenData): Promise<void> {
    const id = crypto.randomUUID();
    this.memoryRefreshTokens.set(data.tokenHash, {
      id,
      userId: data.userId,
      tokenHash: data.tokenHash,
      familyId: data.familyId,
      isRevoked: false,
      expiresAt: data.expiresAt,
      createdAt: new Date(),
    });
  }

  async findRefreshToken(tokenHash: string): Promise<RefreshTokenRecord | null> {
    return this.memoryRefreshTokens.get(tokenHash) || null;
  }

  async revokeRefreshToken(id: string): Promise<void> {
    for (const record of this.memoryRefreshTokens.values()) {
      if (record.id === id) {
        record.isRevoked = true;
      }
    }
  }

  async revokeTokenFamily(familyId: string): Promise<void> {
    for (const record of this.memoryRefreshTokens.values()) {
      if (record.familyId === familyId) {
        record.isRevoked = true;
      }
    }
  }

  async revokeAllUserRefreshTokens(userId: string): Promise<void> {
    for (const record of this.memoryRefreshTokens.values()) {
      if (record.userId === userId) {
        record.isRevoked = true;
      }
    }
  }

  async setEmailVerificationToken(
    userId: string,
    tokenHash: string,
    expiresAt: Date = new Date(Date.now() + 24 * 60 * 60 * 1000),
  ): Promise<void> {
    const user = this.memoryUsers.get(userId);
    if (user) {
      user.emailVerificationToken = tokenHash;
      user.emailVerificationExpiresAt = expiresAt;
    }
  }

  async findUserByVerificationToken(tokenHash: string): Promise<UserEntityWithRoles | null> {
    const now = new Date();
    for (const u of this.memoryUsers.values()) {
      if (
        u.emailVerificationToken === tokenHash &&
        u.emailVerificationExpiresAt &&
        u.emailVerificationExpiresAt > now
      ) {
        return u;
      }
    }
    return null;
  }

  async markEmailAsVerified(userId: string): Promise<void> {
    const user = this.memoryUsers.get(userId);
    if (!user) {
      throw new NotFoundError('User not found');
    }
    user.isEmailVerified = true;
    user.emailVerificationToken = null;
    user.emailVerificationExpiresAt = null;

    // Security fix: do not reactivate suspended or deactivated accounts
    if (user.status === 'PENDING_VERIFICATION') {
      user.status = 'ACTIVE';
    }
  }

  async setPasswordResetToken(userId: string, tokenHash: string, expiresAt: Date): Promise<void> {
    const user = this.memoryUsers.get(userId);
    if (user) {
      user.passwordResetToken = tokenHash;
      user.passwordResetExpiresAt = expiresAt;
    }
  }

  async findUserByPasswordResetToken(tokenHash: string): Promise<UserEntityWithRoles | null> {
    const now = new Date();
    for (const u of this.memoryUsers.values()) {
      if (
        u.passwordResetToken === tokenHash &&
        u.passwordResetExpiresAt &&
        u.passwordResetExpiresAt > now
      ) {
        return u;
      }
    }
    return null;
  }

  async updatePasswordAndClearResetToken(userId: string, newPasswordHash: string): Promise<void> {
    const user = this.memoryUsers.get(userId);
    if (user) {
      user.passwordHash = newPasswordHash;
      user.passwordResetToken = null;
      user.passwordResetExpiresAt = null;
    }
  }

  async assignUserRole(userId: string, roleName: UserRole): Promise<void> {
    const user = this.memoryUsers.get(userId);
    if (user) {
      const hasRole = user.roles.some((r) => r.role.name === roleName);
      if (!hasRole) {
        user.roles.push({
          role: {
            name: roleName,
          },
        });
      }
    }
  }

  async updateLastLogin(userId: string): Promise<void> {
    const user = this.memoryUsers.get(userId);
    if (user) {
      user.lastLoginAt = new Date();
    }
  }

  clearMemory(): void {
    this.memoryUsers.clear();
    this.memoryRefreshTokens.clear();
  }
}
