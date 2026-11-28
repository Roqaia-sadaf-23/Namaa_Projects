using FluentValidation;

namespace Namaa.Application.Invoices.Commands.CancelInvoice;

public sealed class CancelInvoiceCommandValidator : AbstractValidator<CancelInvoiceCommand>
{
    public CancelInvoiceCommandValidator(
)
    {
        RuleFor(x => x.Id).GreaterThan(0);
    }
}
