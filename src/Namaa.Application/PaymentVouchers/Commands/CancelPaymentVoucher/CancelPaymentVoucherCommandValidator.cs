using FluentValidation;

namespace Namaa.Application.PaymentVouchers.Commands.CancelPaymentVoucher;

public sealed class CancelPaymentVoucherCommandValidator : AbstractValidator<CancelPaymentVoucherCommand>
{
    public CancelPaymentVoucherCommandValidator(
)
    {
        RuleFor(x => x.Id).GreaterThan(0);
    }
}
