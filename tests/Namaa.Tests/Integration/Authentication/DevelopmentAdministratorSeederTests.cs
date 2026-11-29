using System.Net.Http.Headers;
using System.Security.Cryptography;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.FileProviders;
using Microsoft.Extensions.Hosting;
using Microsoft.EntityFrameworkCore;
using Namaa.Api.Initialization;
using Namaa.Application.Abstractions.Authentication;
using Namaa.Application.Common.Authorization;
using Namaa.Infrastructure.Persistence;
using Namaa.Tests.Common;

namespace Namaa.Tests.Integration.Authentication;

[Collection(AcceptanceTestCollection.Name)]
public sealed class DevelopmentAdministratorSeederTests(NamaaApiFixture fixture)
{
    [Fact]
    public async Task Seeder_DoesNothingOutsideDevelopment()
    {
        var email = $"bootstrap-{Guid.NewGuid():N}@example.test";
        var password = CreatePassword();
        var configuration = CreateConfiguration(email, password);
        var before = await fixture.WithDbContextAsync(db => db.Users.CountAsync());

        await using (var scope = fixture.Factory.Services.CreateAsyncScope())
        {
            var seeder = CreateSeeder(scope.ServiceProvider.GetRequiredService<NamaaDbContext>(),
                scope.ServiceProvider.GetRequiredService<IPasswordHasher>(), configuration, "Testing");
            await seeder.SeedAsync();
        }

        var after = await fixture.WithDbContextAsync(db => db.Users.CountAsync());
        Assert.Equal(before, after);
    }

    [Fact]
    public async Task Seeder_IsIdempotentAndCreatedAdministratorCanObtainJwt()
    {
        var email = $"bootstrap-{Guid.NewGuid():N}@example.test";
        var password = CreatePassword();
        var configuration = CreateConfiguration(email, password);

        await using (var scope = fixture.Factory.Services.CreateAsyncScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<NamaaDbContext>();
            var seeder = CreateSeeder(db, scope.ServiceProvider.GetRequiredService<IPasswordHasher>(), configuration, "Development");
            await seeder.SeedAsync();
            await seeder.SeedAsync();
        }

        var account = await fixture.WithDbContextAsync(db => db.Users
            .Where(user => user.Email == email)
            .Select(user => new { user.IsActive, Role = user.Role.Name })
            .SingleAsync());
        Assert.True(account.IsActive);
        Assert.Equal(RoleNames.Administrator, account.Role);

        using var client = fixture.CreateClient();
        var tokens = await NamaaApiFixture.LoginAsync(client, email, password);
        Assert.False(string.IsNullOrWhiteSpace(tokens.AccessToken));
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", tokens.AccessToken);
        using var authorizedResponse = await client.GetAsync("/api/users");
        Assert.True(authorizedResponse.IsSuccessStatusCode);

        var accountCount = await fixture.WithDbContextAsync(db => db.Users.CountAsync(user => user.Email == email));
        Assert.Equal(1, accountCount);
    }

    private static DevelopmentAdministratorSeeder CreateSeeder(
        NamaaDbContext db,
        IPasswordHasher passwordHasher,
        IConfiguration configuration,
        string environmentName) => new(
            db,
            passwordHasher,
            configuration,
            new TestHostEnvironment(environmentName));

    private static IConfiguration CreateConfiguration(string email, string password) =>
        new ConfigurationBuilder().AddInMemoryCollection(new Dictionary<string, string?>
        {
            [DevelopmentAdministratorSeeder.EmailSetting] = email,
            [DevelopmentAdministratorSeeder.PasswordSetting] = password
        }).Build();

    private static string CreatePassword() => $"T!{Convert.ToBase64String(RandomNumberGenerator.GetBytes(32))}";

    private sealed class TestHostEnvironment(string environmentName) : IHostEnvironment
    {
        public string EnvironmentName { get; set; } = environmentName;
        public string ApplicationName { get; set; } = "Namaa.Tests";
        public string ContentRootPath { get; set; } = AppContext.BaseDirectory;
        public IFileProvider ContentRootFileProvider { get; set; } = new NullFileProvider();
    }
}
