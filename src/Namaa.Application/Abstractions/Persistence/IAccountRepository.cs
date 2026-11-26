using Namaa.Domain.Entities;

namespace Namaa.Application.Abstractions.Persistence;

public interface IAccountRepository
{
    Task<bool> ExistsByAccountCodeAsync(
string value,
CancellationToken cancellationToken = default
);

    Task<Account?> FindByIdAsync(
        long id,
        CancellationToken cancellationToken = default
        );

    Task<Account?> FindForUpdateAsync(
        long id,
        CancellationToken cancellationToken = default
    );

    Task<IReadOnlyList<Account>> GetAllAsync(
        CancellationToken cancellationToken = default
        );

    Task AddAsync(
        Account entity,
        CancellationToken cancellationToken = default
        );
}
