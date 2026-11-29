using System.ComponentModel.DataAnnotations;
using System.Data;
using Microsoft.EntityFrameworkCore;
using Namaa.Application.Abstractions.Authentication;
using Namaa.Application.Common.Authorization;
using Namaa.Domain.Entities;
using Namaa.Infrastructure.Persistence;

namespace Namaa.Api.Initialization;

public sealed class DevelopmentAdministratorSeeder(
    NamaaDbContext dbContext,
    IPasswordHasher passwordHasher,
    IConfiguration configuration,
    IHostEnvironment environment)
{
    public const string EmailSetting = "BootstrapAdministrator:Email";
    public const string PasswordSetting = "BootstrapAdministrator:Password";
    public const string FullNameSetting = "BootstrapAdministrator:FullName";
    private const string DefaultFullName = "Namaa Administrator";

    public async Task SeedAsync(CancellationToken cancellationToken = default)
    {
        if (!environment.IsDevelopment())
        {
            return;
        }

        var configuredEmail = configuration[EmailSetting];
        var configuredPassword = configuration[PasswordSetting];
        if (string.IsNullOrWhiteSpace(configuredEmail) && string.IsNullOrWhiteSpace(configuredPassword))
        {
            return;
        }

        if (string.IsNullOrWhiteSpace(configuredEmail) || string.IsNullOrWhiteSpace(configuredPassword))
        {
            throw new InvalidOperationException(
                "Both BootstrapAdministrator:Email and BootstrapAdministrator:Password must be configured to initialize the local administrator.");
        }

        var email = configuredEmail.Trim();
        var fullName = configuration[FullNameSetting]?.Trim();
        if (email.Length > 254 || !new EmailAddressAttribute().IsValid(email))
        {
            throw new InvalidOperationException("BootstrapAdministrator:Email must be a valid email address of at most 254 characters.");
        }

        if (configuredPassword.Length > 1024 || string.IsNullOrWhiteSpace(configuredPassword))
        {
            throw new InvalidOperationException("BootstrapAdministrator:Password must contain between 1 and 1024 non-whitespace characters.");
        }

        fullName = string.IsNullOrWhiteSpace(fullName) ? DefaultFullName : fullName;
        if (fullName.Length > 200)
        {
            throw new InvalidOperationException("BootstrapAdministrator:FullName must not exceed 200 characters.");
        }

        await using var transaction = await dbContext.Database.BeginTransactionAsync(
            IsolationLevel.Serializable,
            cancellationToken);

        var administratorRole = await dbContext.Roles
            .SingleOrDefaultAsync(role => role.Name == RoleNames.Administrator, cancellationToken);
        if (administratorRole is null)
        {
            administratorRole = Role.Create(RoleNames.Administrator);
            dbContext.Roles.Add(administratorRole);
            await dbContext.SaveChangesAsync(cancellationToken);
        }

        var existingUser = await dbContext.Users
            .Include(user => user.Role)
            .SingleOrDefaultAsync(user => user.Email == email, cancellationToken);

        if (existingUser is not null)
        {
            if (!existingUser.IsActive || existingUser.Role.Name != RoleNames.Administrator)
            {
                throw new InvalidOperationException(
                    "The configured BootstrapAdministrator:Email is already assigned to a non-Administrator or inactive user. No existing account was changed.");
            }

            if (!passwordHasher.Verify(configuredPassword, existingUser.PasswordHash))
            {
                throw new InvalidOperationException(
                    "The configured BootstrapAdministrator account already exists with a different password. Existing credentials were not changed.");
            }

            await transaction.CommitAsync(cancellationToken);
            return;
        }

        var user = User.Create(
            administratorRole.Id,
            fullName,
            email,
            phoneNumber: null,
            passwordHasher.Hash(configuredPassword));
        dbContext.Users.Add(user);
        await dbContext.SaveChangesAsync(cancellationToken);
        await transaction.CommitAsync(cancellationToken);
    }
}
