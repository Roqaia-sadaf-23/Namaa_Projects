using MediatR;
using Namaa.Application.Common.Concurrency;
using Namaa.Application.Users.Dtos;
using Namaa.Domain.Common.Results;

namespace Namaa.Application.Users.Commands.UpdateUser;

public sealed record UpdateUserCommand(
    long Id,
    byte RoleId,
    string FullName,
    string? Email,
    string? PhoneNumber,
    bool IsActive,
    string RowVersion
) : IRequest<Result<UserDto>>, IConcurrencyCommand;
