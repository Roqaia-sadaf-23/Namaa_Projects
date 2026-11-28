using Namaa.Domain.Entities;

namespace Namaa.Application.Abstractions.Persistence;

public interface IPaymentVoucherRepository
{
    Task<bool> ExistsByNumberAsync(
string number,
CancellationToken cancellationToken = default
);

    Task<PaymentVoucher?> FindByIdAsync(
        long id,
        CancellationToken cancellationToken = default
    );

    Task<PaymentVoucher?> FindForUpdateAsync(
        long id,
        CancellationToken cancellationToken = default
    );

    Task<IReadOnlyList<PaymentVoucher>> GetAllAsync(
        CancellationToken cancellationToken = default
        );

    Task AddAsync(
        PaymentVoucher entity,
        CancellationToken cancellationToken = default
        );
}
