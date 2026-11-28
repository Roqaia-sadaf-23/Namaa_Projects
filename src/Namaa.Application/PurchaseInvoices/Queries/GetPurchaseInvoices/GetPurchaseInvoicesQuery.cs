using MediatR;
using Namaa.Application.PurchaseInvoices.Dtos;
using Namaa.Domain.Common.Results;

namespace Namaa.Application.PurchaseInvoices.Queries.GetPurchaseInvoices;

public sealed record GetPurchaseInvoicesQuery : IRequest<Result<IReadOnlyList<PurchaseInvoiceDto>>>;
