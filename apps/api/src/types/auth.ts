import { UserRole } from '@campusconnect/shared';

export interface TokenPayload {
  userId: string;
  email: string;
  roles: UserRole[];
  activeRole: UserRole;
  familyId?: string;
}

export interface UserEntityWithRoles {
  id: string;
  email: string;
  passwordHash: string;
  status: string;
  isEmailVerified: boolean;
  emailVerificationToken?: string | null;
  emailVerificationExpiresAt?: Date | null;
  passwordResetToken?: string | null;
  passwordResetExpiresAt?: Date | null;
  lastLoginAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date | null;
  profile?: {
    firstName: string;
    lastName: string;
    universityName?: string | null;
    avatarUrl?: string | null;
    isStudentVerified: boolean;
  } | null;
  roles: Array<{
    role: {
      name: string;
    };
  }>;
}

export interface RefreshTokenRecord {
  id: string;
  userId: string;
  tokenHash: string;
  familyId: string;
  isRevoked: boolean;
  expiresAt: Date;
  createdAt: Date;
}
