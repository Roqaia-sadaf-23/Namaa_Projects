using Namaa.Domain.Entities;

namespace Namaa.Application.Abstractions.Persistence;

public interface IInvoiceRepository
{
    Task<bool> ExistsByNumberAsync(
string number,
CancellationToken cancellationToken = default
);

    Task<Invoice?> FindByIdAsync(
        long id,
        CancellationToken cancellationToken = default
        );

    Task<Invoice?> FindForUpdateAsync(
        long id,
        CancellationToken cancellationToken = default
    );

    Task<IReadOnlyList<Invoice>> GetAllAsync(
        CancellationToken cancellationToken = default
        );

    Task AddAsync(
        Invoice entity,
        CancellationToken cancellationToken = default
        );
}
