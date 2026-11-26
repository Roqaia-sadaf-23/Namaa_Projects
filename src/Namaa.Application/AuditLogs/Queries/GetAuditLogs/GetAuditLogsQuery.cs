using MediatR;
using Namaa.Application.AuditLogs.Dtos;
using Namaa.Domain.Common.Results;

namespace Namaa.Application.AuditLogs.Queries.GetAuditLogs;

public sealed record GetAuditLogsQuery(
long? UserId,
string? EntityType,
DateTime? From,
DateTime? To
) : IRequest<Result<IReadOnlyList<AuditLogDto>>>;
