using MediatR;
using Namaa.Application.Users.Dtos;
using Namaa.Domain.Common.Results;

namespace Namaa.Application.Users.Commands.ApproveRegistration;

public sealed record ApproveRegistrationCommand(long Id) : IRequest<Result<UserDto>>;
