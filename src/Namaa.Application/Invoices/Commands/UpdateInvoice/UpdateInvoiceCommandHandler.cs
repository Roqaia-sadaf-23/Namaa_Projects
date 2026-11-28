using MediatR;
using Namaa.Application.Abstractions.Persistence;
using Namaa.Application.Invoices.Dtos;
using Namaa.Domain.Common.Errors;
using Namaa.Domain.Common.Results;

namespace Namaa.Application.Invoices.Commands.UpdateInvoice;

public sealed class UpdateInvoiceCommandHandler(
IInvoiceRepository repository,
IApplicationDbContext db
) : IRequestHandler<UpdateInvoiceCommand, Result<InvoiceDto>>
{
    public async Task<Result<InvoiceDto>> Handle(
UpdateInvoiceCommand request,
CancellationToken cancellationToken
)
    {
        var e = await repository.FindForUpdateAsync(request.Id, cancellationToken);
        if (e is null)
            return Result.Failure<InvoiceDto>(InvoiceErrors.NotFound);
        if (e.Status.ToString() != "Draft")
            return Result.Failure<InvoiceDto>(InvoiceErrors.NotDraft);
        e.UpdateDetails(request.IssueDate, request.DueDate, request.Notes);
        await db.SaveChangesAsync(cancellationToken);
        return Result.Success(InvoiceDto.FromEntity(e));
    }
}
