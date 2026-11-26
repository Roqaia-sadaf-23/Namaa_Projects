using Namaa.Domain.Common.Results;

namespace Namaa.Domain.Common.Errors;

public static class CostCenterErrors
{
    public static readonly Error NotFound = new("CostCenters.NotFound", "The requested costcenter was not found.", ErrorType.NotFound);

    public static readonly Error Duplicate = new("CostCenters.Duplicate", "The unique number or code already exists.", ErrorType.Conflict);

    public static readonly Error NotDraft = new("CostCenters.NotDraft", "Only draft records can be updated.", ErrorType.Conflict);
}
