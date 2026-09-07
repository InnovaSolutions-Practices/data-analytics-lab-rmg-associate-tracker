using Microsoft.EntityFrameworkCore;
using RMG.Application.Interfaces;
using RMG.Infrastructure.BackgroundJobs;
using RMG.Infrastructure.Data;
using RMG.Infrastructure.Matching;
using RMG.Infrastructure.Services;
using RMG.Infrastructure.Sync;
using System.Text.Json;
using System.Text.Json.Serialization;

var builder = WebApplication.CreateBuilder(args);

// ─────────────────────────────────────────────────────────────────────
// JSON — snake_case serialization so frontend mappers work without change
// ─────────────────────────────────────────────────────────────────────
builder.Services.AddControllers().AddJsonOptions(opts =>
{
    opts.JsonSerializerOptions.PropertyNamingPolicy = JsonNamingPolicy.SnakeCaseLower;
    opts.JsonSerializerOptions.DefaultIgnoreCondition = JsonIgnoreCondition.WhenWritingNull;
    opts.JsonSerializerOptions.ReferenceHandler = ReferenceHandler.IgnoreCycles;
});

// ─────────────────────────────────────────────────────────────────────
// Swagger / OpenAPI
// ─────────────────────────────────────────────────────────────────────
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(opts =>
{
    opts.SwaggerDoc("v1", new() { Title = "RMG Portal API", Version = "v1" });
});

// ─────────────────────────────────────────────────────────────────────
// CORS — allow Vite dev server (port 5173/5174) and any local origin
// ─────────────────────────────────────────────────────────────────────
var allowedOrigins = builder.Configuration
    .GetSection("Cors:AllowedOrigins")
    .Get<string[]>() ?? ["http://localhost:5173"];

builder.Services.AddCors(opts =>
{
    opts.AddDefaultPolicy(policy =>
        policy.WithOrigins(allowedOrigins)
              .AllowAnyHeader()
              .AllowAnyMethod());
});

// ─────────────────────────────────────────────────────────────────────
// Database — RMGPortalDB (EF Core / SQL Server)
// ─────────────────────────────────────────────────────────────────────
builder.Services.AddDbContext<RmgDbContext>(opts =>
    opts.UseSqlServer(
        builder.Configuration.GetConnectionString("RmgDatabase"),
        sqlOpts => sqlOpts.CommandTimeout(60)
    )
);

// ─────────────────────────────────────────────────────────────────────
// Application Services (scoped)
// ─────────────────────────────────────────────────────────────────────
builder.Services.AddScoped<IAssociateService,  AssociateService>();
builder.Services.AddScoped<IPracticeService,   PracticeService>();
builder.Services.AddScoped<IOpportunityService, OpportunityService>();
builder.Services.AddScoped<ITrainingService,   TrainingService>();
builder.Services.AddScoped<ISkillService,      SkillService>();
builder.Services.AddScoped<IMatchingEngine,    RuleBasedMatchingEngine>();

// ─────────────────────────────────────────────────────────────────────
// Sync Services (scoped — consumed by the hosted service)
// ─────────────────────────────────────────────────────────────────────
builder.Services.AddScoped<EpasSyncService>();
builder.Services.AddScoped<EcpSyncService>();

// ─────────────────────────────────────────────────────────────────────
// Background Sync Hosted Service
// ─────────────────────────────────────────────────────────────────────
builder.Services.AddHostedService<SyncHostedService>();

// ─────────────────────────────────────────────────────────────────────
// Health Checks
// ─────────────────────────────────────────────────────────────────────
builder.Services.AddHealthChecks()
    .AddDbContextCheck<RmgDbContext>("rmg-database");

var app = builder.Build();

// ─────────────────────────────────────────────────────────────────────
// Middleware Pipeline
// ─────────────────────────────────────────────────────────────────────
app.UseSwagger();
app.UseSwaggerUI(opts =>
{
    opts.SwaggerEndpoint("/swagger/v1/swagger.json", "RMG Portal API v1");
    opts.RoutePrefix = "swagger";
});

app.UseCors();
app.UseAuthorization();
app.MapControllers();
app.MapHealthChecks("/health");

// ─────────────────────────────────────────────────────────────────────
// NOTE: Database migrations are applied manually via CLI only.
//       DO NOT call db.Database.MigrateAsync() here for the existing
//       RMGPortalDB — the schema is pre-existing and must not be altered.
//
//   To apply a migration manually:
//     cd backend
//     set ASPNETCORE_ENVIRONMENT=Development
//     dotnet ef database update --project RMG.Infrastructure --startup-project RMG.Api
// ─────────────────────────────────────────────────────────────────────

app.Run();
