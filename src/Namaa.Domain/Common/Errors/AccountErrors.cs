using Namaa.Domain.Common.Results;

namespace Namaa.Domain.Common.Errors;

public static class AccountErrors
{
    public static readonly Error NotFound = new("Accounts.NotFound", "The requested account was not found.", ErrorType.NotFound);

    public static readonly Error Duplicate = new("Accounts.Duplicate", "The unique number or code already exists.", ErrorType.Conflict);

    public static readonly Error NotDraft = new("Accounts.NotDraft", "Only draft records can be updated.", ErrorType.Conflict);
}
