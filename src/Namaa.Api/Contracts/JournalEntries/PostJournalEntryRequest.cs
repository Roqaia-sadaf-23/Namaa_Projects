namespace Namaa.Api.Contracts.JournalEntries;

public sealed record PostJournalEntryRequest(
DateTime PostedAt,
string RowVersion
);
