using MediatR;
using Namaa.Application.Common.Concurrency;
using Namaa.Application.Invoices.Dtos;
using Namaa.Domain.Common.Results;

namespace Namaa.Application.Invoices.Commands.UpdateInvoice;

public sealed record UpdateInvoiceCommand(
    long Id,
    DateTime IssueDate,
    DateTime? DueDate,
    string? Notes,
    string RowVersion
) : IRequest<Result<InvoiceDto>>, IConcurrencyCommand;
