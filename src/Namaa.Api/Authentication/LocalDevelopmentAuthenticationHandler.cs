using System.Net;
using System.Security.Claims;
using System.Text.Encodings.Web;
using Microsoft.AspNetCore.Authentication;
using Microsoft.Extensions.Options;
using Namaa.Application.Abstractions.Persistence;
using Namaa.Application.Common.Authorization;

namespace Namaa.Api.Authentication;

public sealed class LocalDevelopmentAuthenticationHandler(
    IOptionsMonitor<AuthenticationSchemeOptions> options,
    ILoggerFactory logger,
    UrlEncoder encoder,
    IConfiguration configuration,
    IUserRepository users)
    : AuthenticationHandler<AuthenticationSchemeOptions>(options, logger, encoder)
{
    protected override async Task<AuthenticateResult> HandleAuthenticateAsync()
    {
        if (!HasDevelopmentRequestMarker() || !IsLocalRequest(Context))
            return AuthenticateResult.NoResult();

        var email = configuration[DevelopmentAuthenticationConfiguration.AdministratorEmailSetting]?.Trim();
        if (string.IsNullOrWhiteSpace(email))
            return AuthenticateResult.NoResult();

        var user = await users.FindByEmailWithRoleAsync(email, Context.RequestAborted);
        if (user is null || !user.IsActive ||
            !string.Equals(user.Role.Name, RoleNames.Administrator, StringComparison.Ordinal))
            return AuthenticateResult.NoResult();

        var claims = new[]
        {
            new Claim(ClaimTypes.NameIdentifier, user.Id.ToString(System.Globalization.CultureInfo.InvariantCulture)),
            new Claim(ClaimTypes.Name, user.FullName),
            new Claim(ClaimTypes.Email, user.Email ?? email),
            new Claim(ClaimTypes.Role, RoleNames.Administrator)
        };
        var identity = new ClaimsIdentity(claims, Scheme.Name, ClaimTypes.Name, ClaimTypes.Role);
        var principal = new ClaimsPrincipal(identity);
        return AuthenticateResult.Success(new AuthenticationTicket(principal, Scheme.Name));
    }

    private bool HasDevelopmentRequestMarker() =>
        Context.Request.Headers.TryGetValue(DevelopmentAuthenticationConfiguration.RequestHeader, out var values) &&
        values.Count == 1 &&
        string.Equals(values[0], "enabled", StringComparison.Ordinal);

    internal static bool IsLocalRequest(HttpContext context)
    {
        var host = context.Request.Host.Host;
        var isLocalHost = string.Equals(host, "localhost", StringComparison.OrdinalIgnoreCase) ||
                          (IPAddress.TryParse(host, out var hostAddress) && IPAddress.IsLoopback(hostAddress));
        var remoteAddress = context.Connection.RemoteIpAddress;
        if (remoteAddress?.IsIPv4MappedToIPv6 == true)
            remoteAddress = remoteAddress.MapToIPv4();

        return isLocalHost && remoteAddress is not null && IPAddress.IsLoopback(remoteAddress);
    }
}
