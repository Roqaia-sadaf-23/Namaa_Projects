using Namaa.Domain.Entities;

namespace Namaa.Application.Abstractions.Persistence;

public interface INotificationRepository
{
    Task<Notification?> FindByIdAsync(
long userId,
long id,
CancellationToken cancellationToken = default
);

    Task<Notification?> FindForUpdateAsync(
        long userId,
        long id,
        CancellationToken cancellationToken = default
    );

    Task<IReadOnlyList<Notification>> GetAllAsync(
        long userId,
        bool? isRead,
        CancellationToken cancellationToken = default
    );
}
