using Microsoft.Extensions.Configuration;
using Namaa.Api.Authentication;

namespace Namaa.Tests.Authentication;

public sealed class DevelopmentAuthenticationConfigurationTests
{
    [Theory]
    [InlineData("Production")]
    [InlineData("Staging")]
    [InlineData("Testing")]
    public void Development_authentication_is_rejected_outside_development_even_when_enabled(string environmentName)
    {
        var configuration = new ConfigurationBuilder()
            .AddInMemoryCollection(new Dictionary<string, string?>
            {
                [DevelopmentAuthenticationConfiguration.EnabledSetting] = "true"
            })
            .Build();

        Assert.False(DevelopmentAuthenticationConfiguration.IsEnabled(environmentName, configuration));
    }

    [Fact]
    public void Development_authentication_is_disabled_by_default()
    {
        var configuration = new ConfigurationBuilder().Build();

        Assert.False(DevelopmentAuthenticationConfiguration.IsEnabled("Development", configuration));
    }

    [Fact]
    public void Development_authentication_requires_explicit_opt_in()
    {
        var configuration = new ConfigurationBuilder()
            .AddInMemoryCollection(new Dictionary<string, string?>
            {
                [DevelopmentAuthenticationConfiguration.EnabledSetting] = "true"
            })
            .Build();

        Assert.True(DevelopmentAuthenticationConfiguration.IsEnabled("Development", configuration));
    }
}
