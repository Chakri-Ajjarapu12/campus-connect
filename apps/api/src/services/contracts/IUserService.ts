import { UserRole, UserStatus } from '@campusconnect/shared';

export interface RegisterUserInput {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  campusId?: string;
  department?: string;
}

export interface UserProfileDTO {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  status: UserStatus;
  isVerified: boolean;
  avatarUrl?: string;
  createdAt: Date;
}

export interface UpdateUserProfileInput {
  firstName?: string;
  lastName?: string;
  bio?: string;
  skills?: string[];
  avatarUrl?: string;
}

export interface IUserService {
  register(input: RegisterUserInput): Promise<UserProfileDTO>;
  getProfile(userId: string): Promise<UserProfileDTO>;
  updateProfile(userId: string, input: UpdateUserProfileInput): Promise<UserProfileDTO>;
  verifyInstitutionalEmail(token: string): Promise<{ success: boolean; message: string }>;
  deactivateAccount(userId: string): Promise<void>;
}
