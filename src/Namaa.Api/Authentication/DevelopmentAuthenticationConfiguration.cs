using Microsoft.Extensions.Configuration;

namespace Namaa.Api.Authentication;

public static class DevelopmentAuthenticationConfiguration
{
    public const string EnabledSetting = "DevelopmentAuthentication:Enabled";
    public const string AdministratorEmailSetting = "DevelopmentAuthentication:AdministratorEmail";
    public const string RequestHeader = "X-Namaa-Development-Authentication";
    public const string DevelopmentScheme = "NamaaLocalDevelopment";
    public const string SelectorScheme = "NamaaDevelopmentOrJwt";

    public static bool IsEnabled(string environmentName, IConfiguration configuration) =>
        string.Equals(environmentName, "Development", StringComparison.OrdinalIgnoreCase) &&
        bool.TryParse(configuration[EnabledSetting], out var enabled) && enabled;
}
