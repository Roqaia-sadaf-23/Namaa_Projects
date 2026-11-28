using MediatR;
using Namaa.Application.Abstractions.Persistence;
using Namaa.Application.JournalEntries.Dtos;
using Namaa.Domain.Common.Errors;
using Namaa.Domain.Common.Results;

namespace Namaa.Application.JournalEntries.Queries.GetJournalEntryById;

public sealed class GetJournalEntryByIdQueryHandler(
IJournalEntryRepository repository
) : IRequestHandler<GetJournalEntryByIdQuery, Result<JournalEntryDto>>
{
    public async Task<Result<JournalEntryDto>> Handle(
        GetJournalEntryByIdQuery request,
        CancellationToken cancellationToken
    )
    {
        var e = await repository.FindByIdAsync(request.Id, cancellationToken);
        return e is null ? Result.Failure<JournalEntryDto>(JournalEntryErrors.NotFound) : Result.Success(JournalEntryDto.FromEntity(e));
    }
}
