using FluentValidation;

namespace Namaa.Application.Invoices.Queries.GetInvoiceById;

public sealed class GetInvoiceByIdQueryValidator : AbstractValidator<GetInvoiceByIdQuery>
{
    public GetInvoiceByIdQueryValidator(
) => RuleFor(x => x.Id).GreaterThan(0);
}
