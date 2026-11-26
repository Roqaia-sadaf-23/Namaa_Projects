using Namaa.Domain.Common.Results;

namespace Namaa.Domain.Common.Errors;

public static class PurchaseInvoiceErrors
{
    public static readonly Error NotFound = new("PurchaseInvoices.NotFound", "The purchaseinvoice was not found.", ErrorType.NotFound);

    public static readonly Error DuplicateNumber = new("PurchaseInvoices.DuplicateNumber", "The document number already exists.", ErrorType.Conflict);

    public static readonly Error NotDraft = new("PurchaseInvoices.NotDraft", "Only draft documents can be edited.", ErrorType.Conflict);
}
