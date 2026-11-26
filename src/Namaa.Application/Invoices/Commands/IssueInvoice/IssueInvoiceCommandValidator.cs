using FluentValidation;

namespace Namaa.Application.Invoices.Commands.IssueInvoice;

public sealed class IssueInvoiceCommandValidator : AbstractValidator<IssueInvoiceCommand>
{
    public IssueInvoiceCommandValidator(
)
    {
        RuleFor(x => x.Id).GreaterThan(0);
    }
}
