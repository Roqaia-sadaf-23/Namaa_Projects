using MediatR;
using Namaa.Application.Common.Concurrency;
using Namaa.Application.PurchaseInvoices.Dtos;
using Namaa.Domain.Common.Results;

namespace Namaa.Application.PurchaseInvoices.Commands.PostPurchaseInvoice;

public sealed record PostPurchaseInvoiceCommand(
long Id,
DateTime PostedAt,
string RowVersion
) : IRequest<Result<PurchaseInvoiceDto>>, IConcurrencyCommand;
