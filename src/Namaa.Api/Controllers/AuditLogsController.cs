using MediatR;
using Microsoft.AspNetCore.Mvc;
using Namaa.Api.Extensions;
using Namaa.Application.AuditLogs.Queries.GetAuditLogById;
using Namaa.Application.AuditLogs.Queries.GetAuditLogs;

namespace Namaa.Api.Controllers;

[ApiController]
[Route("api/audit-logs")]
public sealed class AuditLogsController(
ISender sender
) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAll(
        [FromQuery]
long? userId,
        [FromQuery]
string? entityType,
        [FromQuery]
DateTime? from,
        [FromQuery]
DateTime? to,
        CancellationToken cancellationToken
    ) => (await sender.Send(new GetAuditLogsQuery(userId, entityType, from, to), cancellationToken)).ToActionResult(this);

    [HttpGet("{id:long}")]
    public async Task<IActionResult> GetById(
        long id,
        CancellationToken cancellationToken
        ) => (await sender.Send(new GetAuditLogByIdQuery(id), cancellationToken)).ToActionResult(this);
}
