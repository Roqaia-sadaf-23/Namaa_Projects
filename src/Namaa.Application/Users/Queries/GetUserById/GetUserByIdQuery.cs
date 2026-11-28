using MediatR;
using Namaa.Application.Users.Dtos;
using Namaa.Domain.Common.Results;

namespace Namaa.Application.Users.Queries.GetUserById;

public sealed record GetUserByIdQuery(
long Id
) : IRequest<Result<UserDto>>;
