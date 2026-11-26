using MediatR;
using Namaa.Application.Common.Concurrency;
using Namaa.Application.JournalEntries.Dtos;
using Namaa.Domain.Common.Results;

namespace Namaa.Application.JournalEntries.Commands.PostJournalEntry;

public sealed record PostJournalEntryCommand(
long Id,
DateTime PostedAt,
string RowVersion
) : IRequest<Result<JournalEntryDto>>, IConcurrencyCommand;
