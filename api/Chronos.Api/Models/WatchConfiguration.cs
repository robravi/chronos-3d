namespace Chronos.Api.Models;

/// <summary>A customer's watch configuration as submitted by the client.</summary>
public sealed record WatchConfiguration(
    string CaseMaterial,
    string StrapType,
    string StrapColor,
    string DialColor,
    string MarkerStyle,
    string BezelType,
    string ZodiacSign = "none");

/// <summary>One priced component of a quote.</summary>
public sealed record QuoteLine(string Component, string Option, string Label, decimal Price);

/// <summary>Authoritative server-side price breakdown.</summary>
public sealed record Quote(decimal BasePrice, IReadOnlyList<QuoteLine> Lines, decimal Total);

public sealed record CartRequest(WatchConfiguration Configuration);

public sealed record CartResponse(string OrderId, Quote Quote, DateTimeOffset ReservedUntil);
