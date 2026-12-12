using MediatR;
using Namaa.Application.Abstractions.Persistence;
using Namaa.Application.Users.Dtos;
using Namaa.Domain.Common.Errors;
using Namaa.Domain.Common.Results;

namespace Namaa.Application.Users.Commands.ApproveRegistration;

public sealed class ApproveRegistrationCommandHandler(
    IUserRepository users,
    IApplicationDbContext dbContext)
    : IRequestHandler<ApproveRegistrationCommand, Result<UserDto>>
{
    public async Task<Result<UserDto>> Handle(
        ApproveRegistrationCommand request,
        CancellationToken cancellationToken)
    {
        var user = await users.FindForUpdateAsync(request.Id, cancellationToken);
        if (user is null)
            return Result.Failure<UserDto>(UserErrors.NotFound);

        user.ApproveRegistration();
        await dbContext.SaveChangesAsync(cancellationToken);
        return Result.Success(UserDto.FromEntity(user));
    }
}
