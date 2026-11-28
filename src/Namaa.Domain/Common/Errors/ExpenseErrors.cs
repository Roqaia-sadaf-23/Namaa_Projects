using Namaa.Domain.Common.Results;

namespace Namaa.Domain.Common.Errors;

public static class ExpenseErrors
{
    public static readonly Error NotFound = new("Expenses.NotFound", "The requested expense was not found.", ErrorType.NotFound);

    public static readonly Error Duplicate = new("Expenses.Duplicate", "The unique number or code already exists.", ErrorType.Conflict);

    public static readonly Error NotDraft = new("Expenses.NotDraft", "Only draft records can be updated.", ErrorType.Conflict);
}
