import 'express';
import { AuthUserDTO } from '@campusconnect/shared';

export interface AccessTokenPayload {
  userId: string;
  email: string;
  roles: string[];
  activeRole: string;
}

declare global {
  namespace Express {
    interface Request {
      id?: string;
      startTime?: number;
      user?: AuthUserDTO;
      tokenPayload?: AccessTokenPayload;
    }
  }
}
