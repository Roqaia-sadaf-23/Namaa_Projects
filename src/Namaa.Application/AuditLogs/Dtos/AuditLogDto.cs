using Namaa.Domain.Entities;

namespace Namaa.Application.AuditLogs.Dtos;

public sealed record AuditLogDto(
    long Id,
    long? UserId,
    string Action,
    string EntityType,
    long? EntityId,
    string? OldValues,
    string? NewValues,
    string? IpAddress,
    DateTime CreatedAt
)
{
    internal static AuditLogDto FromEntity(
AuditLog e
) => new(e.Id, e.UserId, e.Action, e.EntityType, e.EntityId, e.OldValues, e.NewValues, e.IpAddress, e.CreatedAt);
}
