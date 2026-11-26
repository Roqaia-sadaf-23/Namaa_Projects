using MediatR;
using Namaa.Application.Common.Concurrency;
using Namaa.Application.Payments.Dtos;
using Namaa.Domain.Common.Results;

namespace Namaa.Application.Payments.Commands.CancelPayment;

public sealed record CancelPaymentCommand(
long Id,
string RowVersion
) : IRequest<Result<PaymentDto>>, IConcurrencyCommand;
