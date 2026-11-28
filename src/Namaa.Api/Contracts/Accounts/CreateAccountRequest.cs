namespace Namaa.Api.Contracts.Accounts;

public sealed record CreateAccountRequest(
    string AccountCode,
    string AccountName,
    string AccountType,
    bool IsPostingAllowed,
    string? Description,
    long? ParentAccountId
);
