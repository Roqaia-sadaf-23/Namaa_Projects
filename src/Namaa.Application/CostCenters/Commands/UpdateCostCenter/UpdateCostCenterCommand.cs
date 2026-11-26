using MediatR;
using Namaa.Application.Common.Concurrency;
using Namaa.Application.CostCenters.Dtos;
using Namaa.Domain.Common.Results;

namespace Namaa.Application.CostCenters.Commands.UpdateCostCenter;

public sealed record UpdateCostCenterCommand(
    long Id,
    string Name,
    string? Description,
    long? ParentCostCenterId,
    long? BranchId,
    string RowVersion
) : IRequest<Result<CostCenterDto>>, IConcurrencyCommand;
