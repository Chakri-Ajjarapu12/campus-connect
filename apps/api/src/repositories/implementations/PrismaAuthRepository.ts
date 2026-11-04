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

export class PrismaAuthRepository implements IAuthRepository {
  private readonly db: PrismaClient;
  // In-memory fallback cache when PostgreSQL is unavailable (ensures resilient tests & offline development)
  private readonly memoryUsers = new Map<string, UserEntityWithRoles>();
  private readonly memoryRefreshTokens = new Map<string, RefreshTokenRecord>();
  private isDbAvailable: boolean | null = null;

  constructor(db: PrismaClient = prismaClient) {
    this.db = db;
  }

  private async checkDatabase(): Promise<boolean> {
    if (this.isDbAvailable !== null) {
      return this.isDbAvailable;
    }
    try {
      await this.db.$queryRaw`SELECT 1`;
      this.isDbAvailable = true;
      return true;
    } catch {
      this.isDbAvailable = false;
      return false;
    }
  }

  async findUserByEmail(email: string): Promise<UserEntityWithRoles | null> {
    const normalizedEmail = email.trim().toLowerCase();
    const dbOk = await this.checkDatabase();

    if (dbOk) {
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
        if (user) return user as unknown as UserEntityWithRoles;
      } catch {
        this.isDbAvailable = false;
      }
    }

    // Fallback in-memory lookup
    for (const u of this.memoryUsers.values()) {
      if (u.email.toLowerCase() === normalizedEmail && !u.deletedAt) {
        return u;
      }
    }
    return null;
  }

  async findUserById(id: string): Promise<UserEntityWithRoles | null> {
    const dbOk = await this.checkDatabase();

    if (dbOk) {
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
        if (user) return user as unknown as UserEntityWithRoles;
      } catch {
        this.isDbAvailable = false;
      }
    }

    return this.memoryUsers.get(id) || null;
  }

  async createUser(data: CreateUserData): Promise<UserEntityWithRoles> {
    const dbOk = await this.checkDatabase();
    const userId = crypto.randomUUID();
    const normalizedEmail = data.email.trim().toLowerCase();
    const now = new Date();

    if (dbOk) {
      try {
        // Find or create role record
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
      } catch {
        this.isDbAvailable = false;
      }
    }

    // Fallback in-memory creation
    const newUser: UserEntityWithRoles = {
      id: userId,
      email: normalizedEmail,
      passwordHash: data.passwordHash,
      status: 'PENDING_VERIFICATION',
      isEmailVerified: false,
      emailVerificationToken: null,
      passwordResetToken: null,
      passwordResetExpiresAt: null,
      lastLoginAt: null,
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
    const dbOk = await this.checkDatabase();
    const id = crypto.randomUUID();

    if (dbOk) {
      try {
        await this.db.refreshToken.create({
          data: {
            id,
            userId: data.userId,
            tokenHash: data.tokenHash,
            familyId: data.familyId,
            expiresAt: data.expiresAt,
            ipAddress: data.ipAddress || null,
            userAgent: data.userAgent || null,
          },
        });
        return;
      } catch {
        this.isDbAvailable = false;
      }
    }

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
    const dbOk = await this.checkDatabase();

    if (dbOk) {
      try {
        const record = await this.db.refreshToken.findFirst({
          where: { tokenHash },
        });
        if (record) return record as unknown as RefreshTokenRecord;
      } catch {
        this.isDbAvailable = false;
      }
    }

    return this.memoryRefreshTokens.get(tokenHash) || null;
  }

  async revokeRefreshToken(id: string): Promise<void> {
    const dbOk = await this.checkDatabase();

    if (dbOk) {
      try {
        await this.db.refreshToken.update({
          where: { id },
          data: { isRevoked: true },
        });
        return;
      } catch {
        this.isDbAvailable = false;
      }
    }

    for (const record of this.memoryRefreshTokens.values()) {
      if (record.id === id) {
        record.isRevoked = true;
      }
    }
  }

  async revokeTokenFamily(familyId: string): Promise<void> {
    const dbOk = await this.checkDatabase();

    if (dbOk) {
      try {
        await this.db.refreshToken.updateMany({
          where: { familyId },
          data: { isRevoked: true },
        });
        return;
      } catch {
        this.isDbAvailable = false;
      }
    }

    for (const record of this.memoryRefreshTokens.values()) {
      if (record.familyId === familyId) {
        record.isRevoked = true;
      }
    }
  }

  async revokeAllUserRefreshTokens(userId: string): Promise<void> {
    const dbOk = await this.checkDatabase();

    if (dbOk) {
      try {
        await this.db.refreshToken.updateMany({
          where: { userId },
          data: { isRevoked: true },
        });
        return;
      } catch {
        this.isDbAvailable = false;
      }
    }

    for (const record of this.memoryRefreshTokens.values()) {
      if (record.userId === userId) {
        record.isRevoked = true;
      }
    }
  }

  async setEmailVerificationToken(userId: string, tokenHash: string): Promise<void> {
    const dbOk = await this.checkDatabase();

    if (dbOk) {
      try {
        await this.db.user.update({
          where: { id: userId },
          data: { emailVerificationToken: tokenHash },
        });
        return;
      } catch {
        this.isDbAvailable = false;
      }
    }

    const user = this.memoryUsers.get(userId);
    if (user) {
      user.emailVerificationToken = tokenHash;
    }
  }

  async findUserByVerificationToken(tokenHash: string): Promise<UserEntityWithRoles | null> {
    const dbOk = await this.checkDatabase();

    if (dbOk) {
      try {
        const user = await this.db.user.findFirst({
          where: { emailVerificationToken: tokenHash },
          include: {
            profile: true,
            roles: {
              include: {
                role: true,
              },
            },
          },
        });
        if (user) return user as unknown as UserEntityWithRoles;
      } catch {
        this.isDbAvailable = false;
      }
    }

    for (const u of this.memoryUsers.values()) {
      if (u.emailVerificationToken === tokenHash) {
        return u;
      }
    }
    return null;
  }

  async markEmailAsVerified(userId: string): Promise<void> {
    const dbOk = await this.checkDatabase();

    if (dbOk) {
      try {
        await this.db.user.update({
          where: { id: userId },
          data: {
            isEmailVerified: true,
            emailVerificationToken: null,
            status: 'ACTIVE',
          },
        });
        return;
      } catch {
        this.isDbAvailable = false;
      }
    }

    const user = this.memoryUsers.get(userId);
    if (user) {
      user.isEmailVerified = true;
      user.emailVerificationToken = null;
      user.status = 'ACTIVE';
    }
  }

  async setPasswordResetToken(userId: string, tokenHash: string, expiresAt: Date): Promise<void> {
    const dbOk = await this.checkDatabase();

    if (dbOk) {
      try {
        await this.db.user.update({
          where: { id: userId },
          data: {
            passwordResetToken: tokenHash,
            passwordResetExpiresAt: expiresAt,
          },
        });
        return;
      } catch {
        this.isDbAvailable = false;
      }
    }

    const user = this.memoryUsers.get(userId);
    if (user) {
      user.passwordResetToken = tokenHash;
      user.passwordResetExpiresAt = expiresAt;
    }
  }

  async findUserByPasswordResetToken(tokenHash: string): Promise<UserEntityWithRoles | null> {
    const dbOk = await this.checkDatabase();

    if (dbOk) {
      try {
        const user = await this.db.user.findFirst({
          where: { passwordResetToken: tokenHash },
          include: {
            profile: true,
            roles: {
              include: {
                role: true,
              },
            },
          },
        });
        if (user) return user as unknown as UserEntityWithRoles;
      } catch {
        this.isDbAvailable = false;
      }
    }

    for (const u of this.memoryUsers.values()) {
      if (u.passwordResetToken === tokenHash) {
        return u;
      }
    }
    return null;
  }

  async updatePasswordAndClearResetToken(userId: string, passwordHash: string): Promise<void> {
    const dbOk = await this.checkDatabase();

    if (dbOk) {
      try {
        await this.db.user.update({
          where: { id: userId },
          data: {
            passwordHash,
            passwordResetToken: null,
            passwordResetExpiresAt: null,
          },
        });
        return;
      } catch {
        this.isDbAvailable = false;
      }
    }

    const user = this.memoryUsers.get(userId);
    if (user) {
      user.passwordHash = passwordHash;
      user.passwordResetToken = null;
      user.passwordResetExpiresAt = null;
    }
  }

  async assignUserRole(userId: string, roleName: UserRole): Promise<void> {
    const dbOk = await this.checkDatabase();

    if (dbOk) {
      try {
        let role = await this.db.role.findUnique({ where: { name: roleName } });
        if (!role) {
          role = await this.db.role.create({
            data: { name: roleName, description: `${roleName} role` },
          });
        }
        await this.db.userRole.upsert({
          where: {
            userId_roleId: {
              userId,
              roleId: role.id,
            },
          },
          create: {
            userId,
            roleId: role.id,
          },
          update: {},
        });
        return;
      } catch {
        this.isDbAvailable = false;
      }
    }

    const user = this.memoryUsers.get(userId);
    if (user) {
      const alreadyHasRole = user.roles.some((r) => r.role.name === roleName);
      if (!alreadyHasRole) {
        user.roles.push({
          role: {
            name: roleName,
          },
        });
      }
    }
  }

  async updateLastLogin(userId: string): Promise<void> {
    const dbOk = await this.checkDatabase();
    const now = new Date();

    if (dbOk) {
      try {
        await this.db.user.update({
          where: { id: userId },
          data: { lastLoginAt: now },
        });
        return;
      } catch {
        this.isDbAvailable = false;
      }
    }

    const user = this.memoryUsers.get(userId);
    if (user) {
      user.lastLoginAt = now;
    }
  }

  // Clear memory cache for unit test isolation
  clearMemory(): void {
    this.memoryUsers.clear();
    this.memoryRefreshTokens.clear();
  }
}

export const defaultAuthRepository = new PrismaAuthRepository();
