using MediatR;
using Namaa.Application.Expenses.Dtos;
using Namaa.Domain.Common.Results;

namespace Namaa.Application.Expenses.Commands.CreateExpense;

public sealed record CreateExpenseCommand(
    string ExpenseNumber,
    DateTime ExpenseDate,
    string Category,
    string Description,
    decimal Amount,
    long? ProjectId
) : IRequest<Result<ExpenseDto>>;
