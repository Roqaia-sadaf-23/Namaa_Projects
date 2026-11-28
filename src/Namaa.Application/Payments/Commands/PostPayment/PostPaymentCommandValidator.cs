using FluentValidation;

namespace Namaa.Application.Payments.Commands.PostPayment;

public sealed class PostPaymentCommandValidator : AbstractValidator<PostPaymentCommand>
{
    public PostPaymentCommandValidator(
) => RuleFor(x => x.Id).GreaterThan(0);
}
