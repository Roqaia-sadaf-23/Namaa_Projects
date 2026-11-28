using MediatR;
using Namaa.Application.Abstractions.Persistence;
using Namaa.Application.PaymentVouchers.Dtos;
using Namaa.Domain.Common.Results;

namespace Namaa.Application.PaymentVouchers.Queries.GetPaymentVouchers;

public sealed class GetPaymentVouchersQueryHandler(
IPaymentVoucherRepository repository
) : IRequestHandler<GetPaymentVouchersQuery, Result<IReadOnlyList<PaymentVoucherDto>>>
{
    public async Task<Result<IReadOnlyList<PaymentVoucherDto>>> Handle(
        GetPaymentVouchersQuery request,
        CancellationToken cancellationToken
    ) => Result.Success<IReadOnlyList<PaymentVoucherDto>>((await repository.GetAllAsync(cancellationToken)).Select(PaymentVoucherDto.FromEntity).ToList());
}
