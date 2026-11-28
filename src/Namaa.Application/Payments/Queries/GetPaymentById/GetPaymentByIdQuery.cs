using MediatR;
using Namaa.Application.Payments.Dtos;
using Namaa.Domain.Common.Results;

namespace Namaa.Application.Payments.Queries.GetPaymentById;

public sealed record GetPaymentByIdQuery(
long Id
) : IRequest<Result<PaymentDto>>;
