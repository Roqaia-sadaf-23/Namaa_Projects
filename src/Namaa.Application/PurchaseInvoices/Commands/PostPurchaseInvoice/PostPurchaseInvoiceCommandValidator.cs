using FluentValidation;

namespace Namaa.Application.PurchaseInvoices.Commands.PostPurchaseInvoice;

public sealed class PostPurchaseInvoiceCommandValidator : AbstractValidator<PostPurchaseInvoiceCommand>
{
    public PostPurchaseInvoiceCommandValidator(
) => RuleFor(x => x.Id).GreaterThan(0);
}
