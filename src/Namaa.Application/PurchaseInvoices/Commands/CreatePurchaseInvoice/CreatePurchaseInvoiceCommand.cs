using MediatR;
using Namaa.Application.PurchaseInvoices.Dtos;
using Namaa.Domain.Common.Results;

namespace Namaa.Application.PurchaseInvoices.Commands.CreatePurchaseInvoice;

public sealed record CreatePurchaseInvoiceCommand(
    long SupplierId,
    string PurchaseInvoiceNumber,
    DateTime IssueDate,
    long? ProjectId,
    string? SupplierInvoiceNumber,
    DateTime? DueDate,
    string? Notes
) : IRequest<Result<PurchaseInvoiceDto>>;
