using Namaa.Domain.Common.Results;

namespace Namaa.Domain.Common.Errors;

public static class JournalEntryErrors
{
    public static readonly Error NotFound = new("JournalEntries.NotFound", "The journal entry was not found.", ErrorType.NotFound);

    public static readonly Error Duplicate = new("JournalEntries.Duplicate", "The entry number already exists.", ErrorType.Conflict);

    public static readonly Error NotDraft = new("JournalEntries.NotDraft", "Only draft journal entries can be changed.", ErrorType.Conflict);

    public static readonly Error Unbalanced = new(
        "JournalEntries.Unbalanced",
        "A journal entry must have lines and equal debit and credit totals before posting.",
        ErrorType.Conflict
    );

    public static readonly Error AccountNotPosting = new("JournalEntries.AccountNotPosting", "The account is inactive or does not allow posting.", ErrorType.Conflict);
}
