namespace Namaa.Api.Contracts.PaymentVouchers;

public sealed record AddPaymentVoucherAllocationRequest(
    long PurchaseInvoiceId,
    decimal AllocatedAmount,
    string RowVersion
);
