using Namaa.Domain.Entities;

namespace Namaa.Application.Abstractions.Persistence;

public interface IPaymentRepository
{
    Task<bool> ExistsByPaymentNumberAsync(
string value,
CancellationToken cancellationToken = default
);

    Task<Payment?> FindByIdAsync(
        long id,
        CancellationToken cancellationToken = default
        );

    Task<Payment?> FindForUpdateAsync(
        long id,
        CancellationToken cancellationToken = default
    );

    Task<IReadOnlyList<Payment>> GetAllAsync(
        CancellationToken cancellationToken = default
        );

    Task AddAsync(
        Payment entity,
        CancellationToken cancellationToken = default
        );
}
