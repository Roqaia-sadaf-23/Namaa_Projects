using MediatR;
using Namaa.Application.PaymentVouchers.Dtos;
using Namaa.Domain.Common.Results;

namespace Namaa.Application.PaymentVouchers.Commands.CreatePaymentVoucher;

public sealed record CreatePaymentVoucherCommand(
    string VoucherNumber,
    DateTime VoucherDate,
    string PaymentMethod,
    decimal Amount,
    long? SupplierId,
    string? BeneficiaryName,
    long? ProjectId,
    string? ReferenceNumber,
    string? Notes
) : IRequest<Result<PaymentVoucherDto>>;
