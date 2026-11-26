using MediatR;
using Namaa.Application.Common.Concurrency;
using Namaa.Application.Quotations.Dtos;
using Namaa.Domain.Common.Results;

namespace Namaa.Application.Quotations.Commands.ApproveQuotation;

public sealed record ApproveQuotationCommand(
long Id,
DateTime ApprovedAt,
string RowVersion
) : IRequest<Result<QuotationDto>>, IConcurrencyCommand;
