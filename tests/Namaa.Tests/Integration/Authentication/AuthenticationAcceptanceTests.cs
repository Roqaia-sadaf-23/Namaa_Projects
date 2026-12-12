using System.Net;
using System.Net.Http.Json;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using Namaa.Application.Authentication.Dtos;
using Namaa.Application.Common.Authorization;
using Namaa.Domain.Entities;
using Namaa.Tests.Common;

namespace Namaa.Tests.Integration.Authentication;

[Collection(AcceptanceTestCollection.Name)]
public sealed class AuthenticationAcceptanceTests(NamaaApiFixture fixture)
{
    [Fact]
    public async Task Register_CreatesPendingEmployeeAccount_WithHashedPassword()
    {
        using var client = fixture.CreateClient();
        var email = $"register-{Guid.NewGuid():N}@example.test";
        var password = "SecurePass123";

        using var response = await client.PostAsJsonAsync("/api/auth/register", new
        {
            FullName = "New Public User",
            Email = email.ToUpperInvariant(),
            Password = password,
            ConfirmPassword = password
        });

        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        var registration = (await response.Content.ReadFromJsonAsync<RegistrationDto>())!;
        Assert.True(registration.RequiresApproval);
        Assert.Equal(email, registration.Email);

        var stored = await fixture.WithDbContextAsync(async db =>
            await db.Users
                .AsNoTracking()
                .Include(user => user.Role)
                .SingleAsync(user => user.Email == email));
        Assert.Equal(RoleNames.Employee, stored.Role.Name);
        Assert.False(stored.IsApproved);
        Assert.True(stored.IsActive);
        Assert.NotEqual(password, stored.PasswordHash);

        using var pendingLogin = await client.PostAsJsonAsync("/api/auth/login", new
        {
            Email = email,
            Password = password
        });
        Assert.Equal(HttpStatusCode.Unauthorized, pendingLogin.StatusCode);
        Assert.Equal(
            "Authentication.RegistrationPendingApproval",
            await ReadProblemCodeAsync(pendingLogin));
    }

    [Fact]
    public async Task Register_RejectsDuplicateEmail_AndMismatchedPasswordConfirmation()
    {
        using var client = fixture.CreateClient();
        var email = $"duplicate-{Guid.NewGuid():N}@example.test";
        var request = new
        {
            FullName = "Duplicate User",
            Email = email,
            Password = "SecurePass123",
            ConfirmPassword = "SecurePass123"
        };

        using var first = await client.PostAsJsonAsync("/api/auth/register", request);
        using var duplicate = await client.PostAsJsonAsync("/api/auth/register", request);
        using var mismatch = await client.PostAsJsonAsync("/api/auth/register", new
        {
            FullName = "Mismatch User",
            Email = $"mismatch-{Guid.NewGuid():N}@example.test",
            Password = "SecurePass123",
            ConfirmPassword = "DifferentPass123"
        });

        Assert.Equal(HttpStatusCode.Created, first.StatusCode);
        Assert.Equal(HttpStatusCode.Conflict, duplicate.StatusCode);
        Assert.Equal("Authentication.DuplicateEmail", await ReadProblemCodeAsync(duplicate));
        Assert.Equal(HttpStatusCode.BadRequest, mismatch.StatusCode);
    }

    [Fact]
    public async Task RegistrationApproval_RequiresAdministrator_AndEnablesLogin()
    {
        using var anonymous = fixture.CreateClient();
        var email = $"approval-{Guid.NewGuid():N}@example.test";
        var password = "SecurePass123";
        using var register = await anonymous.PostAsJsonAsync("/api/auth/register", new
        {
            FullName = "Approval User",
            Email = email,
            Password = password,
            ConfirmPassword = password
        });
        var registration = (await register.Content.ReadFromJsonAsync<RegistrationDto>())!;

        var (_, hrClient) = await fixture.CreateAuthenticatedClientForRoleAsync(RoleNames.HR);
        using (hrClient)
        using (var forbidden = await hrClient.PostAsync(
            $"/api/users/{registration.Id}/approve-registration",
            null))
        {
            Assert.Equal(HttpStatusCode.Forbidden, forbidden.StatusCode);
        }

        using var administrator = await fixture.CreateAuthenticatedClientAsync();
        using var approved = await administrator.PostAsync(
            $"/api/users/{registration.Id}/approve-registration",
            null);
        Assert.Equal(HttpStatusCode.OK, approved.StatusCode);

        using var login = await anonymous.PostAsJsonAsync("/api/auth/login", new
        {
            Email = email,
            Password = password
        });
        Assert.Equal(HttpStatusCode.OK, login.StatusCode);
    }

    [Fact]
    public async Task Login_WithValidCredentials_ReturnsTokensWithoutPasswordHash()
    {
        using var client = fixture.CreateClient();
        using var response = await client.PostAsJsonAsync("/api/auth/login", new
        {
            Email = fixture.ActiveEmail,
            fixture.Password
        });

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var body = await response.Content.ReadAsStringAsync();
        var tokens = JsonSerializer.Deserialize<AuthTokenDto>(body, JsonOptions)!;
        Assert.False(string.IsNullOrWhiteSpace(tokens.AccessToken));
        Assert.False(string.IsNullOrWhiteSpace(tokens.RefreshToken));
        Assert.DoesNotContain("passwordHash", body, StringComparison.OrdinalIgnoreCase);
    }

    [Fact]
    public async Task Login_WithWrongOrUnknownCredentials_ReturnsSameGeneric401()
    {
        using var client = fixture.CreateClient();
        using var wrongPassword = await client.PostAsJsonAsync("/api/auth/login", new
        {
            Email = fixture.ActiveEmail,
            Password = fixture.Password + "-wrong"
        });
        using var unknownEmail = await client.PostAsJsonAsync("/api/auth/login", new
        {
            Email = $"unknown-{Guid.NewGuid():N}@example.test",
            fixture.Password
        });

        Assert.Equal(HttpStatusCode.Unauthorized, wrongPassword.StatusCode);
        Assert.Equal(HttpStatusCode.Unauthorized, unknownEmail.StatusCode);
        Assert.Equal(
            await ReadProblemCodeAsync(wrongPassword),
            await ReadProblemCodeAsync(unknownEmail));
    }

    [Fact]
    public async Task Login_WithInactiveUser_Returns401()
    {
        using var client = fixture.CreateClient();
        using var response = await client.PostAsJsonAsync("/api/auth/login", new
        {
            Email = fixture.InactiveEmail,
            fixture.Password
        });

        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
        Assert.Equal("Authentication.UserInactive", await ReadProblemCodeAsync(response));
    }

    [Fact]
    public async Task Refresh_RotatesToken_AndDatabaseStoresOnlyHashes()
    {
        using var client = fixture.CreateClient();
        var first = await fixture.LoginAsync(client);

        var storedHash = await fixture.WithDbContextAsync(db => db.RefreshTokens
            .AsNoTracking()
            .Where(token => token.UserId == fixture.ActiveUserId)
            .OrderByDescending(token => token.Id)
            .Select(token => token.TokenHash)
            .FirstAsync());
        var expectedHash = Convert.ToHexString(
            SHA256.HashData(Encoding.UTF8.GetBytes(first.RefreshToken)));

        Assert.NotEqual(first.RefreshToken, storedHash);
        Assert.Equal(expectedHash, storedHash);

        using var rotate = await client.PostAsJsonAsync("/api/auth/refresh", new
        {
            first.RefreshToken
        });
        Assert.Equal(HttpStatusCode.OK, rotate.StatusCode);
        var second = (await rotate.Content.ReadFromJsonAsync<AuthTokenDto>())!;
        Assert.NotEqual(first.RefreshToken, second.RefreshToken);

        using var oldRetry = await client.PostAsJsonAsync("/api/auth/refresh", new
        {
            first.RefreshToken
        });
        Assert.Equal(HttpStatusCode.Unauthorized, oldRetry.StatusCode);

        using var newRetry = await client.PostAsJsonAsync("/api/auth/refresh", new
        {
            second.RefreshToken
        });
        Assert.Equal(HttpStatusCode.OK, newRetry.StatusCode);
    }

    [Fact]
    public async Task Logout_RevokesRefreshToken()
    {
        using var client = fixture.CreateClient();
        var tokens = await fixture.LoginAsync(client);

        using var logout = await client.PostAsJsonAsync("/api/auth/logout", new
        {
            tokens.RefreshToken
        });
        Assert.Equal(HttpStatusCode.OK, logout.StatusCode);

        using var refresh = await client.PostAsJsonAsync("/api/auth/refresh", new
        {
            tokens.RefreshToken
        });
        Assert.Equal(HttpStatusCode.Unauthorized, refresh.StatusCode);
    }

    private static async Task<string> ReadProblemCodeAsync(HttpResponseMessage response)
    {
        using var document = JsonDocument.Parse(await response.Content.ReadAsStringAsync());
        return document.RootElement.GetProperty("code").GetString()!;
    }

    private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web);
}
