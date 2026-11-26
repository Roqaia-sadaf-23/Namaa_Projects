using Namaa.Domain.Entities;

namespace Namaa.Application.Abstractions.Persistence;

public interface ICostCenterRepository
{
    Task<bool> ExistsByCostCenterCodeAsync(
string value,
CancellationToken cancellationToken = default
);

    Task<CostCenter?> FindByIdAsync(
        long id,
        CancellationToken cancellationToken = default
        );

    Task<CostCenter?> FindForUpdateAsync(
        long id,
        CancellationToken cancellationToken = default
    );

    Task<IReadOnlyList<CostCenter>> GetAllAsync(
        CancellationToken cancellationToken = default
        );

    Task AddAsync(
        CostCenter entity,
        CancellationToken cancellationToken = default
        );
}
