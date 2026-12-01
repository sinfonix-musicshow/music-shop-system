using System.Threading.RateLimiting;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.EntityFrameworkCore;
using MusicShow.Application.Interfaces;
using MusicShow.Application.Services;
using MusicShow.Data.Context;
using MusicShow.Data.Repositories;
using MusicShow.Domain.Interfaces;

namespace MusicShow.Api;

public class Program
{
    public static void Main(string[] args)
    {
        var builder = WebApplication.CreateBuilder(args);

        // ── Base de datos ──────────────────────────────────────────────────────
        builder.Services.AddDbContext<MusicShowDbContext>(options =>
            options.UseSqlite(builder.Configuration.GetConnectionString("DefaultConnection")));

        // ── Repositorios y Servicios ───────────────────────────────────────────
        builder.Services.AddScoped<IInstrumentoRepository, InstrumentoRepository>();
        builder.Services.AddScoped<IInstrumentoService, InstrumentoService>();

        builder.Services.AddScoped<IVentaRepository, VentaRepository>();
        builder.Services.AddScoped<IVentaService, VentaService>();
        builder.Services.AddScoped<IFacturacionService, FacturacionSimuladaService>();

        builder.Services.AddControllers();
        builder.Services.AddEndpointsApiExplorer();
        builder.Services.AddSwaggerGen();

        // ── 1. CORS Restringido ────────────────────────────────────────────────
        var origenesPermitidos = builder.Configuration.GetSection("Cors:OrigenesPermitidos").Get<string[]>()
                                 ?? ["http://localhost:5500", "http://127.0.0.1:5500"];

        builder.Services.AddCors(options =>
        {
            options.AddPolicy("PermitirFrontend", policy =>
            {
                policy.WithOrigins(origenesPermitidos)
                      .WithMethods("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS")
                      .WithHeaders("Content-Type", "X-Api-Key");
            });
        });

        // ── 2. Rate Limiting (Máx. 60 peticiones/min por IP) ───────────────────
        builder.Services.AddRateLimiter(options =>
        {
            options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
            options.AddFixedWindowLimiter("PoliticaGeneral", opt =>
            {
                opt.PermitLimit = 60;
                opt.Window = TimeSpan.FromMinutes(1);
                opt.QueueLimit = 0;
            });
        });

        builder.Services.AddProblemDetails();

        var app = builder.Build();

        // ── 3. Manejo global de errores (Oculta rutas internas en producción) ──
        if (!app.Environment.IsDevelopment())
        {
            app.UseExceptionHandler();
        }

        app.UseRateLimiter();
        app.UseCors("PermitirFrontend");

        if (app.Environment.IsDevelopment())
        {
            app.UseSwagger();
            app.UseSwaggerUI(c =>
            {
                c.SwaggerEndpoint("/swagger/v1/swagger.json", "MusicShow API v1");
                c.RoutePrefix = string.Empty;
            });
        }

        // ── 4. Middleware de API Key Transparente para Escritura ───────────────
        var apiKeySecreta = builder.Configuration["Seguridad:ApiKey"] ?? "MusicShow_ClaveInterna_2026";

        app.Use(async (context, next) =>
        {
            // Permitimos lectura pública (GET) y preflight CORS (OPTIONS) sin clave
            if (HttpMethods.IsGet(context.Request.Method) || HttpMethods.IsOptions(context.Request.Method))
            {
                await next();
                return;
            }

            // Para POST, PUT, PATCH y DELETE exigimos X-Api-Key
            if (!context.Request.Headers.TryGetValue("X-Api-Key", out var claveRecibida) ||
                claveRecibida != apiKeySecreta)
            {
                context.Response.StatusCode = StatusCodes.Status401Unauthorized;
                await context.Response.WriteAsJsonAsync(new { mensaje = "Acceso denegado: clave de operación inválida o ausente." });
                return;
            }

            await next();
        });

        // app.UseHttpsRedirection(); // Comentado porque PM2 corre en HTTP local (puerto 5000)
        app.UseAuthorization();
        app.MapControllers().RequireRateLimiting("PoliticaGeneral");

        app.Run();
    }
}