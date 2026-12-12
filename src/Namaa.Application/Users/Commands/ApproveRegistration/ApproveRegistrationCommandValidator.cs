using FluentValidation;

namespace Namaa.Application.Users.Commands.ApproveRegistration;

public sealed class ApproveRegistrationCommandValidator : AbstractValidator<ApproveRegistrationCommand>
{
    public ApproveRegistrationCommandValidator() => RuleFor(command => command.Id).GreaterThan(0);
}
