using FluentValidation;

namespace Namaa.Application.Quotations.Commands.RejectQuotation;

public sealed class RejectQuotationCommandValidator : AbstractValidator<RejectQuotationCommand>
{
    public RejectQuotationCommandValidator(
)
    {
        RuleFor(x => x.Id).GreaterThan(0);
    }
}
