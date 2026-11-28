using MediatR;
using Namaa.Application.Common.Concurrency;
using Namaa.Application.JournalEntries.Dtos;
using Namaa.Domain.Common.Results;

namespace Namaa.Application.JournalEntries.Commands.AddJournalEntryLine;

public sealed record AddJournalEntryLineCommand(
    long JournalEntryId,
    long AccountId,
    decimal Debit,
    decimal Credit,
    long? BranchId,
    long? CostCenterId,
    long? ProjectId,
    string? Description,
    string RowVersion
) : IRequest<Result<JournalEntryLineDto>>, IConcurrencyCommand;
