namespace Namaa.Api.Contracts.Authentication;

public sealed record RegisterRequest(
    string FullName,
    string Email,
    string Password,
    string ConfirmPassword);
