using Namaa.Domain.Common.Results;

namespace Namaa.Domain.Common.Errors;

public static class InvoiceErrors
{
    public static readonly Error NotFound = new("Invoices.NotFound", "The invoice was not found.", ErrorType.NotFound);

    public static readonly Error DuplicateNumber = new("Invoices.DuplicateNumber", "The document number already exists.", ErrorType.Conflict);

    public static readonly Error NotDraft = new("Invoices.NotDraft", "Only draft documents can be edited.", ErrorType.Conflict);
}
