using MediatR;
using Namaa.Application.Common.Concurrency;
using Namaa.Application.PaymentVouchers.Dtos;
using Namaa.Domain.Common.Results;

namespace Namaa.Application.PaymentVouchers.Commands.PostPaymentVoucher;

public sealed record PostPaymentVoucherCommand(
long Id,
DateTime PostedAt,
string RowVersion
) : IRequest<Result<PaymentVoucherDto>>, IConcurrencyCommand;
