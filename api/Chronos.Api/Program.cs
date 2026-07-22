using System.Collections.Concurrent;
using Chronos.Api.Models;
using Chronos.Api.Services;

var builder = WebApplication.CreateBuilder(args);

var allowedOrigins = builder.Configuration.GetSection("AllowedOrigins").Get<string[]>()
                     ?? ["http://localhost:3000", "http://localhost:3007"];

builder.Services.AddCors(options => options.AddDefaultPolicy(policy =>
    policy.WithOrigins(allowedOrigins).AllowAnyHeader().AllowAnyMethod()));

builder.Services.AddSingleton(new PricingService(
    Path.Combine(AppContext.BaseDirectory, "catalog.json")));

var app = builder.Build();

app.UseCors();

// Mock order store — a real deployment would persist; the API contract stays the same.
var orders = new ConcurrentDictionary<string, CartResponse>();

app.MapGet("/", () => Results.Redirect("/api/catalog"));

app.MapGet("/api/catalog", (PricingService pricing) => Results.Ok(pricing.CatalogForClients()));

app.MapPost("/api/quote", (WatchConfiguration configuration, PricingService pricing) =>
    pricing.TryValidate(configuration, out var error)
        ? Results.Ok(pricing.CreateQuote(configuration))
        : Results.BadRequest(new { error }));

app.MapPost("/api/cart", (CartRequest request, PricingService pricing) =>
{
    if (!pricing.TryValidate(request.Configuration, out var error))
    {
        return Results.BadRequest(new { error });
    }

    var response = new CartResponse(
        OrderId: $"CHR-{Guid.NewGuid().ToString("N")[..8].ToUpperInvariant()}",
        Quote: pricing.CreateQuote(request.Configuration),
        ReservedUntil: DateTimeOffset.UtcNow.AddHours(48));

    orders[response.OrderId] = response;
    return Results.Ok(response);
});

app.Run();

// Exposed for WebApplicationFactory-based integration tests.
public partial class Program;
