using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Configuration;
using RMG.Infrastructure.Sync;

namespace RMG.Infrastructure.BackgroundJobs;

/// <summary>
/// Runs ePAS and ECP sync on a configurable interval.
/// Configured via appsettings: Sync:IntervalMinutes (default: 60)
/// </summary>
public sealed class SyncHostedService : BackgroundService
{
    private readonly IServiceScopeFactory _scopeFactory;
    private readonly ILogger<SyncHostedService> _logger;
    private readonly TimeSpan _interval;
    private readonly bool _epasEnabled;
    private readonly bool _ecpEnabled;

    public SyncHostedService(
        IServiceScopeFactory scopeFactory,
        IConfiguration configuration,
        ILogger<SyncHostedService> logger)
    {
        _scopeFactory = scopeFactory;
        _logger = logger;

        var intervalMinutes = configuration.GetValue<int>("Sync:IntervalMinutes", 60);
        _interval = TimeSpan.FromMinutes(intervalMinutes);
        _epasEnabled = configuration.GetValue<bool>("Sync:EpasEnabled", true);
        _ecpEnabled  = configuration.GetValue<bool>("Sync:EcpEnabled", true);
    }

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        _logger.LogInformation(
            "SyncHostedService started. Interval: {Interval}, ePAS: {Epas}, ECP: {Ecp}",
            _interval, _epasEnabled, _ecpEnabled);

        // Run immediately on startup, then on interval
        await RunSyncAsync(stoppingToken);

        using var timer = new PeriodicTimer(_interval);
        while (!stoppingToken.IsCancellationRequested &&
               await timer.WaitForNextTickAsync(stoppingToken))
        {
            await RunSyncAsync(stoppingToken);
        }
    }

    private async Task RunSyncAsync(CancellationToken ct)
    {
        await using var scope = _scopeFactory.CreateAsyncScope();

        if (_epasEnabled)
        {
            try
            {
                var epasSync = scope.ServiceProvider.GetRequiredService<EpasSyncService>();
                await epasSync.SyncAsync(ct);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Unhandled error during ePAS sync run");
            }
        }

        if (_ecpEnabled)
        {
            try
            {
                var ecpSync = scope.ServiceProvider.GetRequiredService<EcpSyncService>();
                await ecpSync.SyncAsync(ct);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Unhandled error during ECP sync run");
            }
        }
    }
}
