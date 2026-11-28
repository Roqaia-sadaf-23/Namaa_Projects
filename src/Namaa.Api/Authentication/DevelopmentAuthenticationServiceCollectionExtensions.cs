using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.Extensions.Configuration;
using Namaa.Api.Authentication;

namespace Microsoft.Extensions.DependencyInjection;

public static class DevelopmentAuthenticationServiceCollectionExtensions
{
    public static IServiceCollection AddNamaaDevelopmentAuthentication(
        this IServiceCollection services,
        IConfiguration configuration,
        string environmentName)
    {
        if (!DevelopmentAuthenticationConfiguration.IsEnabled(environmentName, configuration))
            return services;

        services.AddAuthentication(options =>
            {
                options.DefaultAuthenticateScheme = DevelopmentAuthenticationConfiguration.SelectorScheme;
                options.DefaultChallengeScheme = DevelopmentAuthenticationConfiguration.SelectorScheme;
                options.DefaultForbidScheme = DevelopmentAuthenticationConfiguration.SelectorScheme;
            })
            .AddPolicyScheme(DevelopmentAuthenticationConfiguration.SelectorScheme, "Local development or JWT", options =>
            {
                options.ForwardDefaultSelector = context =>
                    context.Request.Headers.TryGetValue(DevelopmentAuthenticationConfiguration.RequestHeader, out var values) &&
                    values.Count == 1 &&
                    string.Equals(values[0], "enabled", StringComparison.Ordinal)
                        ? DevelopmentAuthenticationConfiguration.DevelopmentScheme
                        : JwtBearerDefaults.AuthenticationScheme;
            })
            .AddScheme<AuthenticationSchemeOptions, LocalDevelopmentAuthenticationHandler>(
                DevelopmentAuthenticationConfiguration.DevelopmentScheme,
                _ => { });

        return services;
    }
}
