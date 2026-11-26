using Namaa.Domain.Entities;

namespace Namaa.Application.Abstractions.Persistence;

public interface IJournalEntryRepository
{
    Task<bool> ExistsByNumberAsync(
string number,
CancellationToken cancellationToken = default
);

    Task<JournalEntry?> FindByIdAsync(
        long id,
        CancellationToken cancellationToken = default
    );

    Task<JournalEntry?> FindForUpdateAsync(
        long id,
        CancellationToken cancellationToken = default
    );

    Task<IReadOnlyList<JournalEntry>> GetAllAsync(
        CancellationToken cancellationToken = default
        );

    Task AddAsync(
        JournalEntry entity,
        CancellationToken cancellationToken = default
        );
}
