using Namaa.Application.Common.Concurrency;
using Namaa.Domain.Entities;

namespace Namaa.Application.Expenses.Dtos;

public sealed record ExpenseDto(
    long Id,
    long? ProjectId,
    string ExpenseNumber,
    DateTime ExpenseDate,
    string Category,
    string Description,
    decimal Amount,
    long CreatedByUserId,
    DateTime CreatedAt,
    DateTime? UpdatedAt,
    string RowVersion
)
{
    internal static ExpenseDto FromEntity(
Expense e
) => new(
    e.Id,
    e.ProjectId,
    e.ExpenseNumber,
    e.ExpenseDate,
    e.Category,
    e.Description,
    e.Amount,
    e.CreatedByUserId,
    e.CreatedAt,
    e.UpdatedAt,
    ConcurrencyToken.Encode(e.RowVersion)
);
}
