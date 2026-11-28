using FluentValidation;

namespace Namaa.Application.PaymentVouchers.Commands.AddPaymentVoucherAllocation;

public sealed class AddPaymentVoucherAllocationCommandValidator : AbstractValidator<AddPaymentVoucherAllocationCommand>
{
    public AddPaymentVoucherAllocationCommandValidator(
)
    {
        RuleFor(x => x.PaymentVoucherId).GreaterThan(0);
        RuleFor(x => x.PurchaseInvoiceId).GreaterThan(0);
        RuleFor(x => x.AllocatedAmount).GreaterThan(0);
    }
}
