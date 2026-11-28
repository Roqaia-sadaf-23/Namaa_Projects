namespace Namaa.Api.Contracts.CustomerContacts;

public sealed record AddCustomerContactRequest(
    string FullName,
    string? Email,
    string? PhoneNumber,
    string? JobTitle,
    bool IsPrimary
);
