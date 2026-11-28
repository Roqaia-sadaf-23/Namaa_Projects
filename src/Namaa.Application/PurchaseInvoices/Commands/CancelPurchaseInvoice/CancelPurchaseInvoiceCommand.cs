using MediatR;
using Namaa.Application.Common.Concurrency;
using Namaa.Application.PurchaseInvoices.Dtos;
using Namaa.Domain.Common.Results;

namespace Namaa.Application.PurchaseInvoices.Commands.CancelPurchaseInvoice;

public sealed record CancelPurchaseInvoiceCommand(
long Id,
string RowVersion
) : IRequest<Result<PurchaseInvoiceDto>>, IConcurrencyCommand;
