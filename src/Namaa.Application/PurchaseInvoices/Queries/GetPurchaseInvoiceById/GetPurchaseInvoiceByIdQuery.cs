using MediatR;
using Namaa.Application.PurchaseInvoices.Dtos;
using Namaa.Domain.Common.Results;

namespace Namaa.Application.PurchaseInvoices.Queries.GetPurchaseInvoiceById;

public sealed record GetPurchaseInvoiceByIdQuery(
long Id
) : IRequest<Result<PurchaseInvoiceDto>>;
