using MediatR;
using Namaa.Application.PaymentVouchers.Dtos;
using Namaa.Domain.Common.Results;

namespace Namaa.Application.PaymentVouchers.Queries.GetPaymentVoucherById;

public sealed record GetPaymentVoucherByIdQuery(
long Id
) : IRequest<Result<PaymentVoucherDto>>;
