import { PaginationParams, PaginatedResult } from '@campusconnect/shared';

export interface NotificationDTO {
  id: string;
  userId: string;
  type: string;
  title: string;
  body: string;
  read: boolean;
  metadata?: Record<string, unknown>;
  createdAt: Date;
}

export interface SendNotificationInput {
  userId: string;
  type: string;
  title: string;
  body: string;
  metadata?: Record<string, unknown>;
}

export interface INotificationService {
  send(input: SendNotificationInput): Promise<NotificationDTO>;
  markAsRead(notificationId: string, userId: string): Promise<NotificationDTO>;
  markAllAsRead(userId: string): Promise<number>;
  getUserNotifications(
    userId: string,
    pagination: PaginationParams,
  ): Promise<PaginatedResult<NotificationDTO>>;
}
