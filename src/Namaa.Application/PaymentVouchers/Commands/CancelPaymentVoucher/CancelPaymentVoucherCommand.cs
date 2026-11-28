using MediatR;
using Namaa.Application.Common.Concurrency;
using Namaa.Application.PaymentVouchers.Dtos;
using Namaa.Domain.Common.Results;

namespace Namaa.Application.PaymentVouchers.Commands.CancelPaymentVoucher;

public sealed record CancelPaymentVoucherCommand(
long Id,
string RowVersion
) : IRequest<Result<PaymentVoucherDto>>, IConcurrencyCommand;
