using Namaa.Application.Common.Concurrency;
using Namaa.Domain.Entities;

namespace Namaa.Application.PurchaseInvoices.Dtos;

public sealed record PurchaseInvoiceItemDto(
    long Id,
    long PurchaseInvoiceId,
    short LineNumber,
    string Description,
    decimal Quantity,
    decimal UnitPrice,
    decimal DiscountAmount,
    decimal TaxAmount,
    decimal LineTotal,
    string ParentRowVersion
)
{
    internal static PurchaseInvoiceItemDto FromEntity(
PurchaseInvoiceItem e
) => new(
    e.Id,
    e.PurchaseInvoiceId,
    e.LineNumber,
    e.Description,
    e.Quantity,
    e.UnitPrice,
    e.DiscountAmount,
    e.TaxAmount,
    e.LineTotal,
    ConcurrencyToken.Encode(e.PurchaseInvoice.RowVersion)
);
}

public sealed record PurchaseInvoiceDto(
    long Id,
    long SupplierId,
    long? ProjectId,
    string PurchaseInvoiceNumber,
    string? SupplierInvoiceNumber,
    string Status,
    DateTime IssueDate,
    DateTime? DueDate,
    decimal SubTotal,
    decimal DiscountAmount,
    decimal TaxAmount,
    decimal TotalAmount,
    string? Notes,
    long CreatedByUserId,
    DateTime CreatedAt,
    DateTime? UpdatedAt,
    string RowVersion,
    IReadOnlyList<PurchaseInvoiceItemDto> Items
)
{
    internal static PurchaseInvoiceDto FromEntity(
PurchaseInvoice e
) => new(
    e.Id,
    e.SupplierId,
    e.ProjectId,
    e.PurchaseInvoiceNumber,
    e.SupplierInvoiceNumber,
    e.Status,
    e.IssueDate,
    e.DueDate,
    e.SubTotal,
    e.DiscountAmount,
    e.TaxAmount,
    e.TotalAmount,
    e.Notes,
    e.CreatedByUserId,
    e.CreatedAt,
    e.UpdatedAt,
    ConcurrencyToken.Encode(e.RowVersion),
    e.Items.Select(PurchaseInvoiceItemDto.FromEntity).ToList()
);
}
