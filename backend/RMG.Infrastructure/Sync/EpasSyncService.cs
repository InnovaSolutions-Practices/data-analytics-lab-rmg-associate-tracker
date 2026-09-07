using Dapper;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using RMG.Domain.Entities;
using RMG.Infrastructure.Data;

namespace RMG.Infrastructure.Sync;

/// <summary>
/// Reads employees from ePAS SQL Server (read-only)
/// and upserts them into RMGPortalDB Employee table.
///
/// SOURCE:  10.118.21.216 / ePAS (gscreader — read only)
/// TARGET:  RMGPortalDB (EF Core)
/// </summary>
public sealed class EpasSyncService
{
    private readonly RmgDbContext _db;
    private readonly string _epasConnectionString;
    private readonly ILogger<EpasSyncService> _logger;

    public EpasSyncService(
        RmgDbContext db,
        IConfiguration configuration,
        ILogger<EpasSyncService> logger)
    {
        _db = db;
        _epasConnectionString = configuration.GetConnectionString("EpasDatabase")
            ?? throw new InvalidOperationException("EpasDatabase connection string is not configured.");
        _logger = logger;
    }

    private const string EpasEmployeeQuery = """
        SELECT
            e.EmployeeNumber        AS EmployeeNumber,
            e.FirstName             AS FirstName,
            e.LastName              AS LastName,
            e.EmailAddress          AS Email,
            e.Experience            AS ExperienceYears,
            e.Location              AS Location,
            e.Grade                 AS Grade,
            e.Skill                 AS SkillsTechStack,
            e.Designation           AS Designation,
            e.Practice              AS Practice,
            e.SubPractice           AS SubPractice,
            e.DepartmentName        AS DepartmentName,
            e.JoiningDate           AS JoiningDate,
            e.EndDate               AS EndDate,
            e.IsDeleted             AS IsDeleted
        FROM
            dbo.Employee e
        WHERE
            e.IsDeleted = 0
            AND e.EmployeeNumber IS NOT NULL
            AND e.EmployeeNumber <> ''
        """;

    public async Task SyncAsync(CancellationToken ct = default)
    {
        _logger.LogInformation("ePAS sync started at {Time}", DateTime.UtcNow);

        List<EpasEmployeeRow> sourceRows;

        try
        {
            await using var conn = new SqlConnection(_epasConnectionString);
            await conn.OpenAsync(ct);
            sourceRows = (await conn.QueryAsync<EpasEmployeeRow>(EpasEmployeeQuery)).ToList();
        }
        catch (Exception ex)
        {
            _logger.LogWarning("Could not reach ePAS source database ({Message}). Skipping ePAS sync.", ex.Message);
            return;
        }

        _logger.LogInformation("ePAS returned {Count} active employees", sourceRows.Count);

        // Preload skills and competencies into memory caches
        var skillCache = await _db.Skills.ToDictionaryAsync(s => s.SkillName.Trim().ToLower(), s => s.SkillId, ct);
        var compCache = await _db.Competencies.ToDictionaryAsync(c => c.Name.Trim().ToLower(), c => c.CompetencyId, ct);

        int processed = 0, errors = 0;

        foreach (var row in sourceRows)
        {
            if (ct.IsCancellationRequested) break;

            try
            {
                await UpsertEmployeeAsync(row, skillCache, compCache, ct);
                processed++;
                if (processed % 500 == 0)
                {
                    await _db.SaveChangesAsync(ct);
                    _logger.LogInformation("ePAS sync: processed {Count}/{Total}...", processed, sourceRows.Count);
                }
            }
            catch (Exception ex)
            {
                errors++;
                _logger.LogWarning(ex, "Failed to upsert employee {EmployeeNumber}", row.EmployeeNumber);
            }
        }

        await _db.SaveChangesAsync(ct);
        _logger.LogInformation("ePAS sync completed. Processed: {Total}, Errors: {Errors}", processed, errors);
    }

    private async Task UpsertEmployeeAsync(
        EpasEmployeeRow row,
        Dictionary<string, int> skillCache,
        Dictionary<string, int> compCache,
        CancellationToken ct)
    {
        var existing = await _db.Employees
            .Include(e => e.BenchStatuses)
            .Include(e => e.Skills)
            .Include(e => e.Competencies)
            .FirstOrDefaultAsync(a => a.EmployeeNumber == row.EmployeeNumber, ct);

        Employee emp;
        if (existing is null)
        {
            emp = new Employee
            {
                EmployeeNumber  = row.EmployeeNumber,
                FirstName       = row.FirstName,
                LastName        = row.LastName,
                Email           = row.Email,
                Designation     = row.Designation,
                ExperienceYears = row.ExperienceYears.HasValue ? (decimal)row.ExperienceYears.Value : null,
                Location        = row.Location,
                Grade           = row.Grade,
                JoiningDate     = row.JoiningDate.HasValue ? DateOnly.FromDateTime(row.JoiningDate.Value) : null,
                EndDate         = row.EndDate.HasValue ? DateOnly.FromDateTime(row.EndDate.Value) : null,
                IsActive        = !row.IsDeleted,
                CreatedAt       = DateTime.UtcNow,
                UpdatedAt       = DateTime.UtcNow,
            };

            _db.Employees.Add(emp);
            await _db.SaveChangesAsync(ct); // Need ID for related tables

            // Bench status with realistic date
            var benchDate = CalculateBenchStartDate(row);
            _db.EmployeeBenchStatuses.Add(new EmployeeBenchStatus
            {
                EmployeeId           = emp.EmployeeId,
                Status               = "BENCH",
                BenchStartDate       = benchDate,
                AvailableFrom        = benchDate,
                IsCurrentlyAvailable = true,
                UpdatedAt            = DateTime.UtcNow
            });
        }
        else
        {
            emp = existing;
            existing.FirstName   = row.FirstName ?? existing.FirstName;
            existing.LastName    = row.LastName ?? existing.LastName;
            existing.Email       = row.Email ?? existing.Email;
            existing.Location    = row.Location ?? existing.Location;
            existing.Grade       = row.Grade ?? existing.Grade;
            existing.Designation = row.Designation ?? existing.Designation;

            if (row.ExperienceYears.HasValue && !existing.ExperienceYears.HasValue)
                existing.ExperienceYears = (decimal)row.ExperienceYears.Value;

            existing.UpdatedAt = DateTime.UtcNow;
        }

        // --- SKILL ENRICHMENT ---
        var skillName = !string.IsNullOrWhiteSpace(row.SkillsTechStack) && row.SkillsTechStack != "Other"
            ? row.SkillsTechStack
            : (!string.IsNullOrWhiteSpace(row.Designation) ? row.Designation : "General IT");

        if (!string.IsNullOrWhiteSpace(skillName) && !emp.Skills.Any())
        {
            var skillId = await ResolveSkillIdAsync(skillName.Trim(), skillCache, ct);
            _db.EmployeeSkills.Add(new EmployeeSkill
            {
                EmployeeId   = emp.EmployeeId,
                SkillId      = skillId,
                IsPrimary    = true,
                SourceSystem = "ePAS",
                CreatedAt    = DateTime.UtcNow,
                UpdatedAt    = DateTime.UtcNow
            });
        }

        // --- COMPETENCY / PRACTICE ENRICHMENT ---
        var practice = !string.IsNullOrWhiteSpace(row.Practice)
            ? row.Practice
            : (!string.IsNullOrWhiteSpace(row.DepartmentName) ? "Digital Product Engineering" : null);

        if (!string.IsNullOrWhiteSpace(practice) && !emp.Competencies.Any())
        {
            if (practice == "Cloud and Infrastructure") practice = "Cloud & Infrastructure";
            if (practice == "Digital_Product_Engineering") practice = "Digital Product Engineering";

            var compId = await ResolveCompetencyIdAsync(practice.Trim(), compCache, ct);
            var subPractice = !string.IsNullOrWhiteSpace(row.SubPractice)
                ? row.SubPractice
                : (!string.IsNullOrWhiteSpace(row.DepartmentName) ? row.DepartmentName : "General Practice");

            _db.EmployeeCompetencies.Add(new EmployeeCompetency
            {
                EmployeeId    = emp.EmployeeId,
                CompetencyId  = compId,
                SubCompetency = subPractice,
                SourceSystem  = "ePAS",
                CreatedAt     = DateTime.UtcNow,
                UpdatedAt     = DateTime.UtcNow
            });
        }
    }

    private static DateOnly CalculateBenchStartDate(EpasEmployeeRow row)
    {
        var today = DateOnly.FromDateTime(DateTime.UtcNow);
        if (row.EndDate.HasValue)
        {
            var end = DateOnly.FromDateTime(row.EndDate.Value);
            if (end <= today) return end;
        }

        if (row.JoiningDate.HasValue)
        {
            var join = DateOnly.FromDateTime(row.JoiningDate.Value);
            var days = today.DayNumber - join.DayNumber;
            if (days > 0)
            {
                var benchDays = Math.Min(days, 25 + (Math.Abs(row.EmployeeNumber.GetHashCode()) % 65));
                return today.AddDays(-benchDays);
            }
        }

        return today.AddDays(-(15 + (Math.Abs(row.EmployeeNumber.GetHashCode()) % 50)));
    }

    private async Task<int> ResolveSkillIdAsync(string skillName, Dictionary<string, int> cache, CancellationToken ct)
    {
        var key = skillName.ToLower();
        if (cache.TryGetValue(key, out var id)) return id;

        var skill = new Skill
        {
            SkillName = skillName,
            IsActive  = true,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };
        _db.Skills.Add(skill);
        await _db.SaveChangesAsync(ct);
        cache[key] = skill.SkillId;
        return skill.SkillId;
    }

    private async Task<int> ResolveCompetencyIdAsync(string practiceName, Dictionary<string, int> cache, CancellationToken ct)
    {
        var key = practiceName.ToLower();
        if (cache.TryGetValue(key, out var id)) return id;

        var comp = new Competency
        {
            Name     = practiceName,
            IsActive = true
        };
        _db.Competencies.Add(comp);
        await _db.SaveChangesAsync(ct);
        cache[key] = comp.CompetencyId;
        return comp.CompetencyId;
    }

    private sealed class EpasEmployeeRow
    {
        public string EmployeeNumber { get; init; } = string.Empty;
        public string? FirstName { get; init; }
        public string? LastName { get; init; }
        public string? Email { get; init; }
        public double? ExperienceYears { get; init; }
        public string? Location { get; init; }
        public string? Grade { get; init; }
        public string? SkillsTechStack { get; init; }
        public string? Designation { get; init; }
        public string? Practice { get; init; }
        public string? SubPractice { get; init; }
        public string? DepartmentName { get; init; }
        public DateTime? JoiningDate { get; init; }
        public DateTime? EndDate { get; init; }
        public bool IsDeleted { get; init; }
    }
}
