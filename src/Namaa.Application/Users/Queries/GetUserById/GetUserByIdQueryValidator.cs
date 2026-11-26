using FluentValidation;

namespace Namaa.Application.Users.Queries.GetUserById;

public sealed class GetUserByIdQueryValidator : AbstractValidator<GetUserByIdQuery>
{
    public GetUserByIdQueryValidator(
) => RuleFor(x => x.Id).GreaterThan(0);
}
