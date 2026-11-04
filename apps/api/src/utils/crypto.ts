import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { getEnv } from '../config/env';
import { TokenPayload } from '../types/auth';
import { UnauthorizedError } from '../errors/AppError';

const BCRYPT_SALT_ROUNDS = 12;

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, BCRYPT_SALT_ROUNDS);
}

export async function comparePassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function generateSecureToken(bytes = 32): string {
  return crypto.randomBytes(bytes).toString('hex');
}

export function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export function signAccessToken(payload: TokenPayload): string {
  const env = getEnv();
  return jwt.sign(
    {
      jti: crypto.randomUUID(),
      userId: payload.userId,
      email: payload.email,
      roles: payload.roles,
      activeRole: payload.activeRole,
    },
    env.JWT_ACCESS_SECRET,
    {
      expiresIn: env.JWT_ACCESS_EXPIRATION as jwt.SignOptions['expiresIn'],
    },
  );
}

export function signRefreshToken(
  payload: TokenPayload,
  familyId?: string,
): { token: string; familyId: string } {
  const env = getEnv();
  const tokenFamilyId = familyId || crypto.randomUUID();
  const jti = crypto.randomUUID(); // RFC 7519 unique token identifier

  const token = jwt.sign(
    {
      jti,
      userId: payload.userId,
      email: payload.email,
      familyId: tokenFamilyId,
    },
    env.JWT_REFRESH_SECRET,
    {
      expiresIn: env.JWT_REFRESH_EXPIRATION as jwt.SignOptions['expiresIn'],
    },
  );

  return { token, familyId: tokenFamilyId };
}

export function verifyAccessToken(token: string): TokenPayload {
  const env = getEnv();
  try {
    const decoded = jwt.verify(token, env.JWT_ACCESS_SECRET) as TokenPayload;
    return decoded;
  } catch (err) {
    if (err instanceof jwt.TokenExpiredError) {
      throw new UnauthorizedError('Access token has expired', 'TOKEN_EXPIRED');
    }
    throw new UnauthorizedError('Invalid access token', 'TOKEN_INVALID');
  }
}

export function verifyRefreshToken(token: string): TokenPayload & { familyId: string } {
  const env = getEnv();
  try {
    const decoded = jwt.verify(token, env.JWT_REFRESH_SECRET) as TokenPayload & {
      familyId: string;
    };
    return decoded;
  } catch (err) {
    if (err instanceof jwt.TokenExpiredError) {
      throw new UnauthorizedError('Refresh token has expired', 'REFRESH_TOKEN_EXPIRED');
    }
    throw new UnauthorizedError('Invalid refresh token', 'REFRESH_TOKEN_INVALID');
  }
}
