using MediatR;
using Namaa.Application.Common.Concurrency;
using Namaa.Application.PaymentVouchers.Dtos;
using Namaa.Domain.Common.Results;

namespace Namaa.Application.PaymentVouchers.Commands.AddPaymentVoucherAllocation;

public sealed record AddPaymentVoucherAllocationCommand(
    long PaymentVoucherId,
    long PurchaseInvoiceId,
    decimal AllocatedAmount,
    string RowVersion
) : IRequest<Result<PaymentVoucherAllocationDto>>, IConcurrencyCommand;
