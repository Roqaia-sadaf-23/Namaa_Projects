using Namaa.Domain.Entities;

namespace Namaa.Application.Notifications.Dtos;

public sealed record NotificationDto(
    long Id,
    long UserId,
    string Title,
    string Message,
    string? EntityType,
    long? EntityId,
    bool IsRead,
    DateTime CreatedAt,
    DateTime? ReadAt
)
{
    internal static NotificationDto FromEntity(
Notification e
) => new(e.Id, e.UserId, e.Title, e.Message, e.EntityType, e.EntityId, e.IsRead, e.CreatedAt, e.ReadAt);
}
