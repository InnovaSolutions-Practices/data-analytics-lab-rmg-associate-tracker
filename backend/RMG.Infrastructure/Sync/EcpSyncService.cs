using Dapper;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using RMG.Infrastructure.Data;

namespace RMG.Infrastructure.Sync;

/// <summary>
/// Reads employee competency info from ECP_dev SQL Server
/// and enriches RMGPortalDB dbo.EmployeeCompetency.
///
/// SOURCE:  ACSGDKPA001 / ECP_dev (sa)
/// TARGET:  RMGPortalDB dbo.EmployeeCompetency
/// </summary>
public sealed class EcpSyncService
{
    private readonly RmgDbContext _db;
    private readonly string _ecpConnectionString;
    private readonly ILogger<EcpSyncService> _logger;

    public EcpSyncService(
        RmgDbContext db,
        IConfiguration configuration,
        ILogger<EcpSyncService> logger)
    {
        _db = db;
        _ecpConnectionString = configuration.GetConnectionString("EcpDatabase")
            ?? throw new InvalidOperationException("EcpDatabase connection string is not configured.");
        _logger = logger;
    }

    private const string EcpEmployeeQuery = """
        SELECT
            u.EmployeeID            AS EmployeeNumber,
            u.EmployeeName          AS FullName,
            p.Name                  AS Competency,
            d.Name                  AS SubCompetency,
            NULL                    AS ResignationDate
        FROM
            dbo.[User] u
            JOIN dbo.Practice p ON u.PracticeID = p.ID
            LEFT JOIN dbo.Department d ON u.DepartmentId = d.ID
        WHERE
            u.IsActive = 1
            AND u.EmployeeID IS NOT NULL
            AND u.EmployeeID <> ''
        """;

    public async Task SyncAsync(CancellationToken ct = default)
    {
        _logger.LogInformation("ECP sync started at {Time}", DateTime.UtcNow);

        List<EcpEmployeeRow> sourceRows;

        try
        {
            await using var conn = new SqlConnection(_ecpConnectionString);
            await conn.OpenAsync(ct);
            sourceRows = (await conn.QueryAsync<EcpEmployeeRow>(EcpEmployeeQuery)).ToList();
        }
        catch (Exception ex)
        {
            _logger.LogWarning("Could not reach ECP source database ({Message}). Skipping ECP sync.", ex.Message);
            return;
        }

        _logger.LogInformation("ECP returned {Count} employee rows", sourceRows.Count);

        var compCache = await _db.Competencies.ToDictionaryAsync(c => c.Name.Trim().ToLower(), c => c.CompetencyId, ct);
        int enriched = 0, errors = 0;

        foreach (var row in sourceRows)
        {
            if (ct.IsCancellationRequested) break;
            if (string.IsNullOrWhiteSpace(row.EmployeeNumber)) continue;

            try
            {
                var employee = await _db.Employees
                    .Include(e => e.Competencies)
                    .FirstOrDefaultAsync(a => a.EmployeeNumber == row.EmployeeNumber.Trim(), ct);

                if (employee is null) continue;

                if (!string.IsNullOrWhiteSpace(row.Competency))
                {
                    var compName = row.Competency.Trim();
                    if (compName == "Cloud and Infrastructure") compName = "Cloud & Infrastructure";

                    var compKey = compName.ToLower();
                    if (!compCache.TryGetValue(compKey, out var compId))
                    {
                        var newComp = new Domain.Entities.Competency { Name = compName, IsActive = true };
                        _db.Competencies.Add(newComp);
                        await _db.SaveChangesAsync(ct);
                        compId = newComp.CompetencyId;
                        compCache[compKey] = compId;
                    }

                    var existingComp = employee.Competencies.FirstOrDefault();
                    if (existingComp is null)
                    {
                        _db.EmployeeCompetencies.Add(new Domain.Entities.EmployeeCompetency
                        {
                            EmployeeId    = employee.EmployeeId,
                            CompetencyId  = compId,
                            SubCompetency = row.SubCompetency,
                            SourceSystem  = "ECP",
                            CreatedAt     = DateTime.UtcNow,
                            UpdatedAt     = DateTime.UtcNow
                        });
                    }
                    else
                    {
                        existingComp.CompetencyId  = compId;
                        existingComp.SubCompetency = row.SubCompetency ?? existingComp.SubCompetency;
                        existingComp.SourceSystem  = "ECP";
                        existingComp.UpdatedAt     = DateTime.UtcNow;
                    }
                }

                employee.UpdatedAt = DateTime.UtcNow;
                enriched++;
            }
            catch (Exception ex)
            {
                errors++;
                _logger.LogWarning(ex, "Failed to enrich employee {EmployeeNumber}", row.EmployeeNumber);
            }
        }

        await _db.SaveChangesAsync(ct);
        _logger.LogInformation("ECP sync completed. Enriched: {Enriched}, Errors: {Errors}", enriched, errors);
    }

    private sealed class EcpEmployeeRow
    {
        public string EmployeeNumber { get; init; } = string.Empty;
        public string? FullName { get; init; }
        public string? Competency { get; init; }
        public string? SubCompetency { get; init; }
        public DateTime? ResignationDate { get; init; }
    }
}
