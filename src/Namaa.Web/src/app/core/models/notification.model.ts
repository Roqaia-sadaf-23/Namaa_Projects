// Mirrors Namaa.Application.Notifications.Dtos.NotificationDto.
export interface NotificationRecord {
  id: number;
  userId: number;
  title: string;
  message: string;
  entityType: string | null;
  entityId: number | null;
  isRead: boolean;
  createdAt: string;
  readAt: string | null;
}
