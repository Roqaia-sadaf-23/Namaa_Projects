using MediatR;
using Namaa.Application.Common.Concurrency;
using Namaa.Application.Payments.Dtos;
using Namaa.Domain.Common.Results;

namespace Namaa.Application.Payments.Commands.PostPayment;

public sealed record PostPaymentCommand(
long Id,
DateTime PostedAt,
string RowVersion
) : IRequest<Result<PaymentDto>>, IConcurrencyCommand;
