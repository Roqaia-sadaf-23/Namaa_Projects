using MediatR;
using Namaa.Application.Expenses.Dtos;
using Namaa.Domain.Common.Results;

namespace Namaa.Application.Expenses.Queries.GetExpenses;

public sealed record GetExpensesQuery : IRequest<Result<IReadOnlyList<ExpenseDto>>>;
