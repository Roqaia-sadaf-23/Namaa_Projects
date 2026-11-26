namespace Namaa.Api.Contracts.Expenses;

public sealed record CreateExpenseRequest(
    string ExpenseNumber,
    DateTime ExpenseDate,
    string Category,
    string Description,
    decimal Amount,
    long? ProjectId
);
