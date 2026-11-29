using Microsoft.EntityFrameworkCore;
using Namaa.Application.Abstractions.Auditing;
using Namaa.Application.Common.Auditing;
using Namaa.Domain.Entities;

namespace Namaa.Infrastructure.Persistence.Auditing;

public sealed class EfAuditTrail(NamaaDbContext dbContext) : IAuditTrail
{
    public async Task<TResponse> ExecuteAsync<TResponse>(
        Func<Task<TResponse>> operation,
        Func<TResponse, AuditRecord?> auditRecordFactory,
        CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(operation);
        ArgumentNullException.ThrowIfNull(auditRecordFactory);

        // A caller that supplies a transaction owns committing or rolling back the whole operation.
        if (dbContext.Database.CurrentTransaction is not null)
        {
            var response = await operation();
            await SaveAuditAsync(auditRecordFactory(response), cancellationToken);
            return response;
        }

        await using var transaction = await dbContext.Database.BeginTransactionAsync(cancellationToken);
        var result = await operation();
        var record = auditRecordFactory(result);
        if (record is null)
        {
            await transaction.RollbackAsync(CancellationToken.None);
        }
        else
        {
            await SaveAuditAsync(record, cancellationToken);
            await transaction.CommitAsync(cancellationToken);
        }

        return result;
    }

    private async Task SaveAuditAsync(AuditRecord? record, CancellationToken cancellationToken)
    {
        if (record is null)
            return;

        dbContext.AuditLogs.Add(AuditLog.Create(
            record.Action,
            record.EntityType,
            record.ActorUserId,
            record.EntityId,
            newValues: record.NewValues));

        await dbContext.SaveChangesAsync(cancellationToken);
    }
}
