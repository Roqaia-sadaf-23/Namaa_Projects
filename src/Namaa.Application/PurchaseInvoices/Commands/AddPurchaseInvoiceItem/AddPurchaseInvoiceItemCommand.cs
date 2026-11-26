using MediatR;
using Namaa.Application.Common.Concurrency;
using Namaa.Application.PurchaseInvoices.Dtos;
using Namaa.Domain.Common.Results;

namespace Namaa.Application.PurchaseInvoices.Commands.AddPurchaseInvoiceItem;

public sealed record AddPurchaseInvoiceItemCommand(
    long PurchaseInvoiceId,
    string Description,
    decimal Quantity,
    decimal UnitPrice,
    decimal DiscountAmount,
    decimal TaxAmount,
    decimal? LineTotal,
    string RowVersion
) : IRequest<Result<PurchaseInvoiceItemDto>>, IConcurrencyCommand;
