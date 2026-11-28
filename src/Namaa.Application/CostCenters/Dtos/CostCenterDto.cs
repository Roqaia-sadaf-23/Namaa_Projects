using Namaa.Application.Common.Concurrency;
using Namaa.Domain.Entities;

namespace Namaa.Application.CostCenters.Dtos;

public sealed record CostCenterDto(
    long Id,
    string CostCenterCode,
    string Name,
    long? ParentCostCenterId,
    long? BranchId,
    string? Description,
    bool IsActive,
    DateTime CreatedAt,
    DateTime? UpdatedAt,
    string RowVersion
)
{
    internal static CostCenterDto FromEntity(
CostCenter e
) => new(
    e.Id,
    e.CostCenterCode,
    e.Name,
    e.ParentCostCenterId,
    e.BranchId,
    e.Description,
    e.IsActive,
    e.CreatedAt,
    e.UpdatedAt,
    ConcurrencyToken.Encode(e.RowVersion)
);
}
