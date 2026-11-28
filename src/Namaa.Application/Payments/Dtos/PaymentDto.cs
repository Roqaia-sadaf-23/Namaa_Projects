using Namaa.Application.Common.Concurrency;
using Namaa.Domain.Entities;

namespace Namaa.Application.Payments.Dtos;

public sealed record PaymentDto(
    long Id,
    long? InvoiceId,
    long? CustomerId,
    string PaymentNumber,
    DateTime PaymentDate,
    Namaa.Domain.Enums.PaymentMethod PaymentMethod,
    decimal Amount,
    string? ReferenceNumber,
    string? Notes,
    long ReceivedByUserId,
    string Status,
    DateTime? PostedAt,
    long? PostedByUserId,
    DateTime CreatedAt,
    string RowVersion
)
{
    internal static PaymentDto FromEntity(
Payment e
) => new(
    e.Id,
    e.InvoiceId,
    e.CustomerId,
    e.PaymentNumber,
    e.PaymentDate,
    e.PaymentMethod,
    e.Amount,
    e.ReferenceNumber,
    e.Notes,
    e.ReceivedByUserId,
    e.Status,
    e.PostedAt,
    e.PostedByUserId,
    e.CreatedAt,
    ConcurrencyToken.Encode(e.RowVersion)
);
}
