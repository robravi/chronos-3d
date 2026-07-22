using Chronos.Api.Models;
using Chronos.Api.Services;

namespace Chronos.Api.Tests;

public class PricingServiceTests
{
    private static PricingService CreateService() =>
        new(Path.Combine(AppContext.BaseDirectory, "catalog.json"));

    private static WatchConfiguration ValidConfiguration() => new(
        CaseMaterial: "steel",
        StrapType: "oyster",
        StrapColor: "steel",
        DialColor: "sunburstBlue",
        MarkerStyle: "applied",
        BezelType: "fluted");

    [Fact]
    public void ValidConfiguration_Passes()
    {
        Assert.True(CreateService().TryValidate(ValidConfiguration(), out _));
    }

    [Fact]
    public void Quote_SumsBaseAndComponentPrices()
    {
        var quote = CreateService().CreateQuote(ValidConfiguration());

        // 4800 base + 850 fluted + 350 sunburst + 1200 oyster.
        Assert.Equal(7200m, quote.Total);
        Assert.Equal(quote.BasePrice + quote.Lines.Sum(l => l.Price), quote.Total);
    }

    [Fact]
    public void UnknownOption_IsRejected()
    {
        var tampered = ValidConfiguration() with { CaseMaterial = "unobtanium" };

        Assert.False(CreateService().TryValidate(tampered, out var error));
        Assert.Contains("caseMaterial", error);
    }

    [Fact]
    public void StrapColorMustMatchStrapType()
    {
        // Cognac is an alligator color; the bracelet only comes in steel.
        var mismatched = ValidConfiguration() with { StrapColor = "brown" };

        Assert.False(CreateService().TryValidate(mismatched, out var error));
        Assert.Contains("brown", error);
    }

    [Fact]
    public void EveryStrapColorListedInCatalog_Validates()
    {
        var service = CreateService();
        var byType = new Dictionary<string, string[]>
        {
            ["oyster"] = ["steel"],
            ["alligator"] = ["black", "brown"],
            ["nato"] = ["black", "olive", "navy", "bond"],
        };

        foreach (var (strapType, colors) in byType)
        {
            foreach (var color in colors)
            {
                var configuration = ValidConfiguration() with { StrapType = strapType, StrapColor = color };
                Assert.True(service.TryValidate(configuration, out var error), error);
            }
        }
    }
}
