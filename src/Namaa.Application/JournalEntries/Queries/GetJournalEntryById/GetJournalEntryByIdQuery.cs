using MediatR;
using Namaa.Application.JournalEntries.Dtos;
using Namaa.Domain.Common.Results;

namespace Namaa.Application.JournalEntries.Queries.GetJournalEntryById;

public sealed record GetJournalEntryByIdQuery(
long Id
) : IRequest<Result<JournalEntryDto>>;
