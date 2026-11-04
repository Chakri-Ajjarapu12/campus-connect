import { PrismaClient } from '@prisma/client';
import crypto from 'crypto';
import {
  IAuthRepository,
  CreateUserData,
  SaveRefreshTokenData,
} from '../contracts/IAuthRepository';
import { UserEntityWithRoles, RefreshTokenRecord } from '../../types/auth';
import { UserRole } from '@campusconnect/shared';
import prismaClient from '../../config/db';
import { AppError, NotFoundError } from '../../errors/AppError';
import { logger } from '../../utils/logger';

export class PrismaAuthRepository implements IAuthRepository {
  private readonly db: PrismaClient;

  constructor(db: PrismaClient = prismaClient) {
    this.db = db;
  }

  private handleDbError(err: unknown): never {
    if (err instanceof AppError) {
      throw err;
    }
    const message = err instanceof Error ? err.message : String(err);
    logger.error('[PrismaAuthRepository] Database operation failed', {
      error: message,
    });
    throw new AppError(
      503,
      'Database service is temporarily unavailable. Please try again later.',
      'DATABASE_UNAVAILABLE',
    );
  }

  async findUserByEmail(email: string): Promise<UserEntityWithRoles | null> {
    const normalizedEmail = email.trim().toLowerCase();
    try {
      const user = await this.db.user.findUnique({
        where: { email: normalizedEmail },
        include: {
          profile: true,
          roles: {
            include: {
              role: true,
            },
          },
        },
      });
      if (!user || user.deletedAt) return null;
      return user as unknown as UserEntityWithRoles;
    } catch (err) {
      this.handleDbError(err);
    }
  }

  async findUserById(id: string): Promise<UserEntityWithRoles | null> {
    try {
      const user = await this.db.user.findUnique({
        where: { id },
        include: {
          profile: true,
          roles: {
            include: {
              role: true,
            },
          },
        },
      });
      if (!user || user.deletedAt) return null;
      return user as unknown as UserEntityWithRoles;
    } catch (err) {
      this.handleDbError(err);
    }
  }

  async createUser(data: CreateUserData): Promise<UserEntityWithRoles> {
    const userId = crypto.randomUUID();
    const normalizedEmail = data.email.trim().toLowerCase();

    try {
      // Find or create role record in database
      let role = await this.db.role.findUnique({ where: { name: data.initialRole } });
      if (!role) {
        role = await this.db.role.create({
          data: { name: data.initialRole, description: `${data.initialRole} role` },
        });
      }

      const user = await this.db.user.create({
        data: {
          id: userId,
          email: normalizedEmail,
          passwordHash: data.passwordHash,
          status: 'PENDING_VERIFICATION',
          isEmailVerified: false,
          profile: {
            create: {
              firstName: data.firstName.trim(),
              lastName: data.lastName.trim(),
              universityName: data.universityName?.trim() || null,
            },
          },
          roles: {
            create: {
              roleId: role.id,
            },
          },
        },
        include: {
          profile: true,
          roles: {
            include: {
              role: true,
            },
          },
        },
      });

      return user as unknown as UserEntityWithRoles;
    } catch (err) {
      this.handleDbError(err);
    }
  }

  async saveRefreshToken(data: SaveRefreshTokenData): Promise<void> {
    try {
      await this.db.refreshToken.create({
        data: {
          userId: data.userId,
          tokenHash: data.tokenHash,
          familyId: data.familyId,
          expiresAt: data.expiresAt,
          ipAddress: data.ipAddress,
          userAgent: data.userAgent,
          isRevoked: false,
        },
      });
    } catch (err) {
      this.handleDbError(err);
    }
  }

  async findRefreshToken(tokenHash: string): Promise<RefreshTokenRecord | null> {
    try {
      const record = await this.db.refreshToken.findFirst({
        where: { tokenHash },
      });
      if (!record) return null;
      return record as unknown as RefreshTokenRecord;
    } catch (err) {
      this.handleDbError(err);
    }
  }

  async revokeRefreshToken(id: string): Promise<void> {
    try {
      await this.db.refreshToken.update({
        where: { id },
        data: { isRevoked: true },
      });
    } catch (err) {
      this.handleDbError(err);
    }
  }

  async revokeTokenFamily(familyId: string): Promise<void> {
    try {
      await this.db.refreshToken.updateMany({
        where: { familyId },
        data: { isRevoked: true },
      });
    } catch (err) {
      this.handleDbError(err);
    }
  }

  async revokeAllUserRefreshTokens(userId: string): Promise<void> {
    try {
      await this.db.refreshToken.updateMany({
        where: { userId },
        data: { isRevoked: true },
      });
    } catch (err) {
      this.handleDbError(err);
    }
  }

  async setEmailVerificationToken(
    userId: string,
    tokenHash: string,
    _expiresAt?: Date,
  ): Promise<void> {
    try {
      await this.db.user.update({
        where: { id: userId },
        data: {
          emailVerificationToken: tokenHash,
        },
      });
    } catch (err) {
      this.handleDbError(err);
    }
  }

  async findUserByVerificationToken(tokenHash: string): Promise<UserEntityWithRoles | null> {
    try {
      const user = await this.db.user.findFirst({
        where: {
          emailVerificationToken: tokenHash,
        },
        include: {
          profile: true,
          roles: {
            include: {
              role: true,
            },
          },
        },
      });
      if (!user || user.deletedAt) return null;
      return user as unknown as UserEntityWithRoles;
    } catch (err) {
      this.handleDbError(err);
    }
  }

  async markEmailAsVerified(userId: string): Promise<void> {
    try {
      const existingUser = await this.db.user.findUnique({
        where: { id: userId },
        select: { status: true },
      });

      if (!existingUser) {
        throw new NotFoundError('User not found');
      }

      // Security fix: Do NOT reactivate suspended or deactivated accounts
      const shouldActivate = existingUser.status === 'PENDING_VERIFICATION';

      await this.db.user.update({
        where: { id: userId },
        data: {
          isEmailVerified: true,
          emailVerificationToken: null,
          ...(shouldActivate ? { status: 'ACTIVE' } : {}),
        },
      });
    } catch (err) {
      this.handleDbError(err);
    }
  }

  async setPasswordResetToken(userId: string, tokenHash: string, expiresAt: Date): Promise<void> {
    try {
      await this.db.user.update({
        where: { id: userId },
        data: {
          passwordResetToken: tokenHash,
          passwordResetExpiresAt: expiresAt,
        },
      });
    } catch (err) {
      this.handleDbError(err);
    }
  }

  async findUserByPasswordResetToken(tokenHash: string): Promise<UserEntityWithRoles | null> {
    try {
      const user = await this.db.user.findFirst({
        where: {
          passwordResetToken: tokenHash,
          passwordResetExpiresAt: {
            gt: new Date(),
          },
        },
        include: {
          profile: true,
          roles: {
            include: {
              role: true,
            },
          },
        },
      });
      if (!user || user.deletedAt) return null;
      return user as unknown as UserEntityWithRoles;
    } catch (err) {
      this.handleDbError(err);
    }
  }

  async updatePasswordAndClearResetToken(userId: string, newPasswordHash: string): Promise<void> {
    try {
      await this.db.user.update({
        where: { id: userId },
        data: {
          passwordHash: newPasswordHash,
          passwordResetToken: null,
          passwordResetExpiresAt: null,
        },
      });
    } catch (err) {
      this.handleDbError(err);
    }
  }

  async assignUserRole(userId: string, roleName: UserRole): Promise<void> {
    try {
      let role = await this.db.role.findUnique({ where: { name: roleName } });
      if (!role) {
        role = await this.db.role.create({
          data: { name: roleName, description: `${roleName} role` },
        });
      }

      const existingAssignment = await this.db.userRole.findFirst({
        where: {
          userId,
          roleId: role.id,
        },
      });

      if (!existingAssignment) {
        await this.db.userRole.create({
          data: {
            userId,
            roleId: role.id,
          },
        });
      }
    } catch (err) {
      this.handleDbError(err);
    }
  }

  async updateLastLogin(userId: string): Promise<void> {
    try {
      await this.db.user.update({
        where: { id: userId },
        data: { lastLoginAt: new Date() },
      });
    } catch (err) {
      this.handleDbError(err);
    }
  }

  clearMemory(): void {
    // No-op for Prisma repository
  }
}
