using MediatR;
using Namaa.Application.Abstractions.Authentication;
using Namaa.Application.Abstractions.Persistence;
using Namaa.Application.Common.Errors;
using Namaa.Application.Payments.Dtos;
using Namaa.Domain.Common.Errors;
using Namaa.Domain.Common.Results;

namespace Namaa.Application.Payments.Commands.PostPayment;

public sealed class PostPaymentCommandHandler(
    IPaymentRepository repository,
    IUserRepository users,
    ICurrentUser currentUser,
    IApplicationDbContext db
) : IRequestHandler<PostPaymentCommand, Result<PaymentDto>>
{
    public async Task<Result<PaymentDto>> Handle(
PostPaymentCommand request,
CancellationToken cancellationToken
)
    {
        if (!currentUser.IsAuthenticated || currentUser.UserId is not long actorUserId)
            return Result.Failure<PaymentDto>(ApplicationErrors.Unauthenticated);
        var e = await repository.FindForUpdateAsync(request.Id, cancellationToken);
        if (e is null)
            return Result.Failure<PaymentDto>(PaymentErrors.NotFound);
        if (e.Status != "Draft")
            return Result.Failure<PaymentDto>(PaymentErrors.NotDraft);
        if (!await users.ExistsByIdAsync(actorUserId, cancellationToken))
            return Result.Failure<PaymentDto>(new Error("Payments.UserNotFound", "The user was not found.", ErrorType.NotFound));
        e.Post(actorUserId, request.PostedAt);
        await db.SaveChangesAsync(cancellationToken);
        return Result.Success(PaymentDto.FromEntity(e));
    }
}
