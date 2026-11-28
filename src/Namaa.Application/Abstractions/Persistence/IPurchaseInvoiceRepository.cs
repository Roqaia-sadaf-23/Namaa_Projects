using Namaa.Domain.Entities;

namespace Namaa.Application.Abstractions.Persistence;

public interface IPurchaseInvoiceRepository
{
    Task<bool> ExistsByNumberAsync(
string number,
CancellationToken cancellationToken = default
);

    Task<PurchaseInvoice?> FindByIdAsync(
        long id,
        CancellationToken cancellationToken = default
    );

    Task<PurchaseInvoice?> FindForUpdateAsync(
        long id,
        CancellationToken cancellationToken = default
    );

    Task<IReadOnlyList<PurchaseInvoice>> GetAllAsync(
        CancellationToken cancellationToken = default
        );

    Task AddAsync(
        PurchaseInvoice entity,
        CancellationToken cancellationToken = default
        );
}
