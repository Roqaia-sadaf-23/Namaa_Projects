using MediatR;
using Namaa.Application.Payments.Dtos;
using Namaa.Domain.Common.Results;

namespace Namaa.Application.Payments.Commands.CreatePayment;

public sealed record CreatePaymentCommand(
    string PaymentNumber,
    DateTime PaymentDate,
    Namaa.Domain.Enums.PaymentMethod PaymentMethod,
    decimal Amount,
    long? InvoiceId,
    long? CustomerId,
    string? ReferenceNumber,
    string? Notes
) : IRequest<Result<PaymentDto>>;
