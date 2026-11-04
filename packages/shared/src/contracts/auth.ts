import { UserRole } from '../enums/roles';

export interface RegisterDTO {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  confirmPassword: string;
  universityName: string;
  role?: UserRole;
  termsAccepted: boolean;
}

export interface LoginDTO {
  email: string;
  password: string;
}

export interface AuthUserDTO {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  roles: UserRole[];
  activeRole: UserRole;
  isEmailVerified: boolean;
  isStudentVerified: boolean;
  universityName?: string;
  avatarUrl?: string;
  status: string;
}

export interface AuthResponseData {
  user: AuthUserDTO;
  accessToken: string;
}

export interface ForgotPasswordDTO {
  email: string;
}

export interface ResetPasswordDTO {
  token: string;
  password: string;
  confirmPassword: string;
}

export interface VerifyEmailDTO {
  token: string;
}

export interface ResendVerificationDTO {
  email: string;
}

export interface SwitchRoleDTO {
  role: UserRole;
}
