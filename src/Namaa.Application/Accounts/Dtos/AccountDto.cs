using Namaa.Application.Common.Concurrency;
using Namaa.Domain.Entities;

namespace Namaa.Application.Accounts.Dtos;

public sealed record AccountDto(
    long Id,
    string AccountCode,
    string AccountName,
    long? ParentAccountId,
    string AccountType,
    bool IsPostingAllowed,
    bool IsActive,
    string? Description,
    DateTime CreatedAt,
    DateTime? UpdatedAt,
    string RowVersion
)
{
    internal static AccountDto FromEntity(
Account e
) => new(
    e.Id,
    e.AccountCode,
    e.AccountName,
    e.ParentAccountId,
    e.AccountType,
    e.IsPostingAllowed,
    e.IsActive,
    e.Description,
    e.CreatedAt,
    e.UpdatedAt,
    ConcurrencyToken.Encode(e.RowVersion)
);
}
