namespace Namaa.Api.Contracts.CustomerContacts;

public sealed record UpdateCustomerContactRequest(
    string FullName,
    string? Email,
    string? PhoneNumber,
    string? JobTitle,
    bool IsPrimary
);
