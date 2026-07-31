using System.Text.Json;
using Chronos.Api.Models;

namespace Chronos.Api.Services;

/// <summary>
/// Loads the catalog (single source of truth for options and prices) and
/// produces authoritative quotes. The client never prices anything the server
/// doesn't re-verify.
/// </summary>
public sealed class PricingService
{
    private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web);

    private readonly CatalogDocument _catalog;

    public PricingService(string catalogPath)
    {
        using var stream = File.OpenRead(catalogPath);
        _catalog = JsonSerializer.Deserialize<CatalogDocument>(stream, JsonOptions)
                   ?? throw new InvalidOperationException($"Catalog at '{catalogPath}' is empty or invalid.");
    }

    public object CatalogForClients() => _catalog;

    /// <summary>Validates a configuration; returns the offending detail when invalid.</summary>
    public bool TryValidate(WatchConfiguration configuration, out string error)
    {
        var checks = new (string Component, string Option)[]
        {
            ("caseMaterial", configuration.CaseMaterial),
            ("strapType", configuration.StrapType),
            ("strapColor", configuration.StrapColor),
            ("dialColor", configuration.DialColor),
            ("markerStyle", configuration.MarkerStyle),
            ("bezelType", configuration.BezelType),
            ("zodiacSign", configuration.ZodiacSign),
        };

        foreach (var (component, option) in checks)
        {
            if (string.IsNullOrWhiteSpace(option) ||
                !_catalog.Components[component].ContainsKey(option))
            {
                error = $"Unknown {component} '{option}'.";
                return false;
            }
        }

        if (!_catalog.StrapColorsByType[configuration.StrapType].Contains(configuration.StrapColor))
        {
            error = $"Strap color '{configuration.StrapColor}' is not available for strap type '{configuration.StrapType}'.";
            return false;
        }

        error = string.Empty;
        return true;
    }

    public Quote CreateQuote(WatchConfiguration configuration)
    {
        if (!TryValidate(configuration, out var error))
        {
            throw new ArgumentException(error, nameof(configuration));
        }

        var lines = new List<QuoteLine>
        {
            Line("caseMaterial", configuration.CaseMaterial),
            Line("bezelType", configuration.BezelType),
            Line("dialColor", configuration.DialColor),
            Line("markerStyle", configuration.MarkerStyle),
            Line("zodiacSign", configuration.ZodiacSign),
            Line("strapType", configuration.StrapType),
            Line("strapColor", configuration.StrapColor),
        };

        return new Quote(_catalog.BasePrice, lines, _catalog.BasePrice + lines.Sum(l => l.Price));
    }

    private QuoteLine Line(string component, string option)
    {
        var entry = _catalog.Components[component][option];
        return new QuoteLine(component, option, entry.Label, entry.Price);
    }

    private sealed record CatalogEntry(string Label, decimal Price);

    private sealed record CatalogDocument(
        decimal BasePrice,
        Dictionary<string, Dictionary<string, CatalogEntry>> Components,
        Dictionary<string, string[]> StrapColorsByType);
}
