using MediatR;
using Namaa.Application.Common.Concurrency;
using Namaa.Application.Quotations.Dtos;
using Namaa.Domain.Common.Results;

namespace Namaa.Application.Quotations.Commands.RejectQuotation;

public sealed record RejectQuotationCommand(
long Id,
DateTime RejectedAt,
string RowVersion
) : IRequest<Result<QuotationDto>>, IConcurrencyCommand;
