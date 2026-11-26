using Namaa.Domain.Common.Results;

namespace Namaa.Domain.Common.Errors;

public static class PaymentErrors
{
    public static readonly Error NotFound = new("Payments.NotFound", "The requested payment was not found.", ErrorType.NotFound);

    public static readonly Error Duplicate = new("Payments.Duplicate", "The unique number or code already exists.", ErrorType.Conflict);

    public static readonly Error NotDraft = new("Payments.NotDraft", "Only draft records can be updated.", ErrorType.Conflict);
}
