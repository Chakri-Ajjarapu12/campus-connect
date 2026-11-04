export * from '@campusconnect/shared';

export interface RequestContext {
  requestId: string;
  timestamp: string;
  clientIp?: string;
  userAgent?: string;
}
