using FluentValidation;

namespace Namaa.Application.PaymentVouchers.Commands.PostPaymentVoucher;

public sealed class PostPaymentVoucherCommandValidator : AbstractValidator<PostPaymentVoucherCommand>
{
    public PostPaymentVoucherCommandValidator(
) => RuleFor(x => x.Id).GreaterThan(0);
}
