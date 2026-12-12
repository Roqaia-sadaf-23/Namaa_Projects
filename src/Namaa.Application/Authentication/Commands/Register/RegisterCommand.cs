using MediatR;
using Namaa.Application.Authentication.Dtos;
using Namaa.Domain.Common.Results;

namespace Namaa.Application.Authentication.Commands.Register;

public sealed record RegisterCommand(
    string FullName,
    string Email,
    string Password,
    string ConfirmPassword) : IRequest<Result<RegistrationDto>>;
