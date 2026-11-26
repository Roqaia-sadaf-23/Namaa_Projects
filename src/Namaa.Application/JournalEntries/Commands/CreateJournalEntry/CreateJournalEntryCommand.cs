using MediatR;
using Namaa.Application.JournalEntries.Dtos;
using Namaa.Domain.Common.Results;

namespace Namaa.Application.JournalEntries.Commands.CreateJournalEntry;

public sealed record CreateJournalEntryCommand(
    string EntryNumber,
    DateTime EntryDate,
    string? Description,
    string? SourceType,
    long? SourceId
) : IRequest<Result<JournalEntryDto>>;
