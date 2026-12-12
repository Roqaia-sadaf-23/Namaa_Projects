namespace Namaa.Application.Authentication.Dtos;

public sealed record RegistrationDto(long Id, string Email, bool RequiresApproval);
