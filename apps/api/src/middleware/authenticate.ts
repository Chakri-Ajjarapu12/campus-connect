import { Request, Response, NextFunction } from 'express';
import { UserRole } from '@campusconnect/shared';
import { verifyAccessToken } from '../utils/crypto';
import { UnauthorizedError, ForbiddenError } from '../errors/AppError';

export function requireAuth(req: Request, _res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  let token: string | undefined;

  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.substring(7).trim();
  } else if (req.cookies && req.cookies.accessToken) {
    token = req.cookies.accessToken;
  }

  if (!token) {
    next(new UnauthorizedError('Authentication token required', 'TOKEN_MISSING'));
    return;
  }

  try {
    const payload = verifyAccessToken(token);
    req.tokenPayload = {
      userId: payload.userId,
      email: payload.email,
      roles: payload.roles as unknown as string[],
      activeRole: payload.activeRole as unknown as string,
    };
    req.user = {
      id: payload.userId,
      email: payload.email,
      firstName: '',
      lastName: '',
      roles: payload.roles,
      activeRole: payload.activeRole,
      isEmailVerified: true,
      isStudentVerified: false,
      status: 'ACTIVE',
    };
    next();
  } catch (err) {
    next(err);
  }
}

export function optionalAuth(req: Request, _res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  let token: string | undefined;

  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.substring(7).trim();
  } else if (req.cookies && req.cookies.accessToken) {
    token = req.cookies.accessToken;
  }

  if (!token) {
    next();
    return;
  }

  try {
    const payload = verifyAccessToken(token);
    req.tokenPayload = {
      userId: payload.userId,
      email: payload.email,
      roles: payload.roles as unknown as string[],
      activeRole: payload.activeRole as unknown as string,
    };
    req.user = {
      id: payload.userId,
      email: payload.email,
      firstName: '',
      lastName: '',
      roles: payload.roles,
      activeRole: payload.activeRole,
      isEmailVerified: true,
      isStudentVerified: false,
      status: 'ACTIVE',
    };
  } catch {
    // Soft ignore on optional auth
  }

  next();
}

export function requireRole(...allowedRoles: UserRole[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user || !req.tokenPayload) {
      next(new UnauthorizedError('Authentication required', 'UNAUTHORIZED'));
      return;
    }

    const userRoles = req.user.roles || [];
    const hasRole = allowedRoles.some((role) => userRoles.includes(role));

    if (!hasRole) {
      next(
        new ForbiddenError(
          `Access denied. Requires one of: [${allowedRoles.join(', ')}]`,
          'FORBIDDEN',
        ),
      );
      return;
    }

    next();
  };
}
