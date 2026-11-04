export * from '@campusconnect/shared';
export * from './auth';

export interface RequestContext {
  requestId: string;
  timestamp: string;
  clientIp?: string;
  userAgent?: string;
}
