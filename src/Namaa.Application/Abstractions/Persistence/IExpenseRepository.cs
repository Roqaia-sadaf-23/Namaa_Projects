using Namaa.Domain.Entities;

namespace Namaa.Application.Abstractions.Persistence;

public interface IExpenseRepository
{
    Task<bool> ExistsByExpenseNumberAsync(
string value,
CancellationToken cancellationToken = default
);

    Task<Expense?> FindByIdAsync(
        long id,
        CancellationToken cancellationToken = default
        );

    Task<Expense?> FindForUpdateAsync(
        long id,
        CancellationToken cancellationToken = default
    );

    Task<IReadOnlyList<Expense>> GetAllAsync(
        CancellationToken cancellationToken = default
        );

    Task AddAsync(
        Expense entity,
        CancellationToken cancellationToken = default
        );
}
