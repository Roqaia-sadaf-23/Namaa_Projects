using MediatR;
using Namaa.Application.CostCenters.Dtos;
using Namaa.Domain.Common.Results;

namespace Namaa.Application.CostCenters.Queries.GetCostCenterById;

public sealed record GetCostCenterByIdQuery(
long Id
) : IRequest<Result<CostCenterDto>>;
