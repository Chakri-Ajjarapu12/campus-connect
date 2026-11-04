import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { UserRole } from '@campusconnect/shared';
import { IAuthService } from '../services/contracts/IAuthService';
import { defaultAuthService } from '../services/implementations/AuthService';
import { sendSuccess, sendCreated } from '../utils/apiResponse';
import { RequestContext } from '../types';

export const registerSchema = z.object({
  firstName: z.string().min(1, 'First name is required').max(100),
  lastName: z.string().min(1, 'Last name is required').max(100),
  email: z.string().email('Valid university email is required'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  confirmPassword: z.string().min(8, 'Password confirmation is required'),
  universityName: z.string().min(1, 'University name is required'),
  role: z.nativeEnum(UserRole).optional(),
  termsAccepted: z.literal(true, {
    errorMap: () => ({ message: 'Terms and conditions must be accepted' }),
  }),
});

export const loginSchema = z.object({
  email: z.string().email('Valid email is required'),
  password: z.string().min(1, 'Password is required'),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email('Valid email is required'),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(1, 'Reset token is required'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  confirmPassword: z.string().min(8, 'Confirm password is required'),
});

export const verifyEmailSchema = z.object({
  token: z.string().min(1, 'Verification token is required'),
});

export const resendVerificationSchema = z.object({
  email: z.string().email('Valid email is required'),
});

export const selectRoleSchema = z.object({
  role: z.enum([UserRole.WORK_SEEKER, UserRole.TASK_PROVIDER]),
});

export class AuthController {
  private readonly authService: IAuthService;

  constructor(authService: IAuthService = defaultAuthService) {
    this.authService = authService;
  }

  private setRefreshTokenCookie(res: Response, token: string): void {
    const isProduction = process.env.NODE_ENV === 'production';
    res.cookie('refreshToken', token, {
      httpOnly: true,
      secure: isProduction,
      sameSite: isProduction ? 'strict' : 'lax',
      path: '/api/v1/auth',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });
  }

  private clearRefreshTokenCookie(res: Response): void {
    const isProduction = process.env.NODE_ENV === 'production';
    res.clearCookie('refreshToken', {
      httpOnly: true,
      secure: isProduction,
      sameSite: isProduction ? 'strict' : 'lax',
      path: '/api/v1/auth',
    });
  }

  private extractContext(req: Request): RequestContext {
    return {
      requestId: req.id || 'unknown',
      timestamp: new Date().toISOString(),
      clientIp: req.ip || req.socket.remoteAddress,
      userAgent: req.get('user-agent'),
    };
  }

  register = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const context = this.extractContext(req);
      const result = await this.authService.register(req.body, context);

      this.setRefreshTokenCookie(res, result.rawRefreshToken);

      sendCreated(
        res,
        {
          user: result.user,
          accessToken: result.accessToken,
        },
        'User registered successfully. Verification email dispatched.',
      );
    } catch (err) {
      next(err);
    }
  };

  login = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const context = this.extractContext(req);
      const result = await this.authService.login(req.body, context);

      this.setRefreshTokenCookie(res, result.rawRefreshToken);

      sendSuccess(
        res,
        {
          user: result.user,
          accessToken: result.accessToken,
        },
        'Authentication successful',
        200,
      );
    } catch (err) {
      next(err);
    }
  };

  refreshToken = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const rawRefreshToken = req.cookies?.refreshToken || req.body?.refreshToken;
      const context = this.extractContext(req);
      const result = await this.authService.refreshToken(rawRefreshToken, context);

      this.setRefreshTokenCookie(res, result.newRefreshToken);

      sendSuccess(
        res,
        {
          user: result.user,
          accessToken: result.accessToken,
        },
        'Session token refreshed successfully',
        200,
      );
    } catch (err) {
      next(err);
    }
  };

  logout = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const rawRefreshToken = req.cookies?.refreshToken || req.body?.refreshToken;
      await this.authService.logout(rawRefreshToken);
      this.clearRefreshTokenCookie(res);

      sendSuccess(res, { loggedOut: true }, 'Signed out successfully', 200);
    } catch (err) {
      next(err);
    }
  };

  verifyEmail = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const token = req.body?.token || (req.query?.token as string);
      const result = await this.authService.verifyEmail(token);
      sendSuccess(res, result, result.message, 200);
    } catch (err) {
      next(err);
    }
  };

  resendVerification = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const result = await this.authService.resendVerification(req.body.email);
      sendSuccess(res, result, result.message, 200);
    } catch (err) {
      next(err);
    }
  };

  forgotPassword = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const result = await this.authService.forgotPassword(req.body.email);
      sendSuccess(res, result, result.message, 200);
    } catch (err) {
      next(err);
    }
  };

  resetPassword = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const result = await this.authService.resetPassword(req.body.token, req.body.password);
      this.clearRefreshTokenCookie(res);
      sendSuccess(res, result, result.message, 200);
    } catch (err) {
      next(err);
    }
  };

  selectRole = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = req.user!.id;
      const result = await this.authService.selectRole(userId, req.body.role);
      sendSuccess(res, { user: result }, `Active role updated to ${req.body.role}`, 200);
    } catch (err) {
      next(err);
    }
  };

  getCurrentUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = req.user!.id;
      const result = await this.authService.getCurrentUser(userId);
      sendSuccess(res, { user: result }, 'User profile retrieved', 200);
    } catch (err) {
      next(err);
    }
  };
}

export const defaultAuthController = new AuthController();
