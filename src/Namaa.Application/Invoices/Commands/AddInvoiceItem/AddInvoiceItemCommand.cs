using MediatR;
using Namaa.Application.Common.Concurrency;
using Namaa.Application.Invoices.Dtos;
using Namaa.Domain.Common.Results;

namespace Namaa.Application.Invoices.Commands.AddInvoiceItem;

public sealed record AddInvoiceItemCommand(
    long InvoiceId,
    string Description,
    decimal Quantity,
    decimal UnitPrice,
    decimal DiscountAmount,
    decimal TaxAmount,
    long? ServiceId,
    string RowVersion
) : IRequest<Result<InvoiceItemDto>>, IConcurrencyCommand;
