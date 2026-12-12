using MediatR;
using Namaa.Application.Abstractions.Authentication;
using Namaa.Application.Abstractions.Persistence;
using Namaa.Application.Authentication.Dtos;
using Namaa.Application.Common.Authorization;
using Namaa.Domain.Common.Errors;
using Namaa.Domain.Common.Results;
using Namaa.Domain.Entities;

namespace Namaa.Application.Authentication.Commands.Register;

public sealed class RegisterCommandHandler(
    IUserRepository users,
    IRoleRepository roles,
    IPasswordHasher passwordHasher,
    IApplicationDbContext dbContext)
    : IRequestHandler<RegisterCommand, Result<RegistrationDto>>
{
    public async Task<Result<RegistrationDto>> Handle(
        RegisterCommand request,
        CancellationToken cancellationToken)
    {
        var email = request.Email.Trim().ToLowerInvariant();
        if (await users.EmailExistsAsync(email, cancellationToken))
            return Result.Failure<RegistrationDto>(AuthenticationErrors.DuplicateEmail);

        var employeeRole = await roles.FindByNameAsync(RoleNames.Employee, cancellationToken);
        if (employeeRole is null)
            return Result.Failure<RegistrationDto>(AuthenticationErrors.RegistrationRoleUnavailable);

        var user = User.CreatePendingRegistration(
            employeeRole.Id,
            request.FullName.Trim(),
            email,
            passwordHasher.Hash(request.Password));

        await users.AddAsync(user, cancellationToken);
        await dbContext.SaveChangesAsync(cancellationToken);

        return Result.Success(new RegistrationDto(user.Id, email, true));
    }
}
