using Namaa.Domain.Common.Results;

namespace Namaa.Domain.Common.Errors;

public static class PaymentVoucherErrors
{
    public static readonly Error NotFound = new("PaymentVouchers.NotFound", "The payment voucher was not found.", ErrorType.NotFound);

    public static readonly Error Duplicate = new("PaymentVouchers.Duplicate", "The voucher number already exists.", ErrorType.Conflict);

    public static readonly Error NotDraft = new("PaymentVouchers.NotDraft", "Only draft vouchers can be changed.", ErrorType.Conflict);

    public static readonly Error AllocationExceeded = new("PaymentVouchers.AllocationExceeded", "Allocations cannot exceed the voucher amount.", ErrorType.Conflict);
}
