using Microsoft.EntityFrameworkCore;
using RMG.Application.DTOs;
using RMG.Application.Interfaces;
using RMG.Domain.Entities;
using RMG.Infrastructure.Data;

namespace RMG.Infrastructure.Services;

/// <summary>
/// Associate CRUD and bulk operations mapped to RMGPortalDB schema (dbo.Employee and related tables).
/// </summary>
public sealed class AssociateService : IAssociateService
{
    private readonly RmgDbContext _db;

    public AssociateService(RmgDbContext db)
    {
        _db = db;
    }

    // ─────────────────────────────────────────────────────────────────
    // LIST
    // ─────────────────────────────────────────────────────────────────

    public async Task<List<AssociateListItemDto>> GetAllAsync(CancellationToken ct = default)
    {
        List<Employee> rows;
        try
        {
            rows = await _db.Employees
                .Include(e => e.BenchStatuses)
                .Include(e => e.Skills).ThenInclude(es => es.Skill)
                .Include(e => e.Competencies).ThenInclude(ec => ec.Competency)
                .Include(e => e.Projects).ThenInclude(ep => ep.Project)
                .Include(e => e.Opportunities)
                .OrderBy(e => e.FirstName)
                .ThenBy(e => e.LastName)
                .ToListAsync(ct);
        }
        catch
        {
            rows = await _db.Employees
                .Include(e => e.BenchStatuses)
                .Include(e => e.Skills).ThenInclude(es => es.Skill)
                .Include(e => e.Competencies).ThenInclude(ec => ec.Competency)
                .Include(e => e.Projects).ThenInclude(ep => ep.Project)
                .OrderBy(e => e.FirstName)
                .ThenBy(e => e.LastName)
                .ToListAsync(ct);
        }

        return rows.Select(MapToListItem).ToList();
    }

    public async Task<List<AssociateListItemDto>> GetForExportAsync(CancellationToken ct = default)
        => await GetAllAsync(ct);

    // ─────────────────────────────────────────────────────────────────
    // DETAIL
    // ─────────────────────────────────────────────────────────────────

    public async Task<AssociateDto?> GetByEmpIdAsync(string empId, CancellationToken ct = default)
    {
        var trimmed = empId.Trim();
        var e = await _db.Employees
            .Include(e => e.BenchStatuses)
            .Include(e => e.Skills).ThenInclude(es => es.Skill)
            .Include(e => e.Competencies).ThenInclude(ec => ec.Competency)
            .Include(e => e.Projects).ThenInclude(ep => ep.Project)
            .FirstOrDefaultAsync(e => e.EmployeeNumber == trimmed || e.EmployeeId.ToString() == trimmed, ct);

        if (e is null) return null;

        List<Opportunity> dbOpps = [];
        try
        {
            dbOpps = await _db.Opportunities
                .Where(o => o.EmployeeId == e.EmployeeId || o.EmployeeNumber == e.EmployeeNumber)
                .OrderByDescending(o => o.OpportunityDate)
                .ThenByDescending(o => o.CreatedAt)
                .ToListAsync(ct);
        }
        catch { }

        List<Training> dbTrainings = [];
        try
        {
            dbTrainings = await _db.Trainings
                .Where(t => t.EmployeeId == e.EmployeeId || t.EmployeeNumber == e.EmployeeNumber)
                .OrderByDescending(t => t.StartDate)
                .ThenByDescending(t => t.CreatedAt)
                .ToListAsync(ct);
        }
        catch { }

        return MapToDto(e, dbOpps, dbTrainings);
    }

    // ─────────────────────────────────────────────────────────────────
    // EXISTS
    // ─────────────────────────────────────────────────────────────────

    public async Task<bool> ExistsAsync(string empId, CancellationToken ct = default)
    {
        var trimmed = empId.Trim();
        return await _db.Employees.AnyAsync(e => e.EmployeeNumber == trimmed || e.EmployeeId.ToString() == trimmed, ct);
    }

    // ─────────────────────────────────────────────────────────────────
    // CREATE
    // ─────────────────────────────────────────────────────────────────

    public async Task<string> CreateAsync(CreateAssociateRequest req, CancellationToken ct = default)
    {
        var nameParts = (req.Name ?? "").Trim().Split(' ', 2);
        var firstName = nameParts.Length > 0 ? nameParts[0] : "";
        var lastName  = nameParts.Length > 1 ? nameParts[1] : "";

        var employee = new Employee
        {
            EmployeeNumber  = req.EmpId.Trim(),
            FirstName       = firstName,
            LastName        = lastName,
            Email           = req.Email?.Trim(),
            Grade           = req.Grade,
            ExperienceYears = req.ExperienceYears,
            Location        = req.Location,
            JoiningDate     = ParseDate(req.BenchStartDate),
            IsActive        = true,
            CreatedAt       = DateTime.UtcNow,
            UpdatedAt       = DateTime.UtcNow
        };

        _db.Employees.Add(employee);
        await _db.SaveChangesAsync(ct);

        // Bench status
        var benchStatus = new EmployeeBenchStatus
        {
            EmployeeId           = employee.EmployeeId,
            Status               = NormalizeStatusToDb(req.Status),
            BenchStartDate       = ParseDate(req.BenchStartDate),
            AvailableFrom        = ParseDate(req.BenchStartDate),
            IsCurrentlyAvailable = req.Status.Equals("Available", StringComparison.OrdinalIgnoreCase),
            Reason               = req.Comments,
            UpdatedAt            = DateTime.UtcNow
        };
        _db.EmployeeBenchStatuses.Add(benchStatus);

        // Competency / Practice mapping
        if (req.PracticeId.HasValue && req.PracticeId.Value > 0)
        {
            _db.EmployeeCompetencies.Add(new EmployeeCompetency
            {
                EmployeeId    = employee.EmployeeId,
                CompetencyId  = req.PracticeId.Value,
                SubCompetency = null,
                SourceSystem  = "RMG",
                CreatedAt     = DateTime.UtcNow,
                UpdatedAt     = DateTime.UtcNow
            });
        }

        // Skills mapping
        if (!string.IsNullOrWhiteSpace(req.Skills))
        {
            var skillNames = req.Skills.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);
            foreach (var skillName in skillNames)
            {
                var existingSkill = await _db.Skills.FirstOrDefaultAsync(s => s.SkillName.ToLower() == skillName.ToLower(), ct);
                if (existingSkill is null)
                {
                    existingSkill = new Skill { SkillName = skillName, IsActive = true, CreatedAt = DateTime.UtcNow, UpdatedAt = DateTime.UtcNow };
                    _db.Skills.Add(existingSkill);
                    await _db.SaveChangesAsync(ct);
                }

                _db.EmployeeSkills.Add(new EmployeeSkill
                {
                    EmployeeId       = employee.EmployeeId,
                    SkillId          = existingSkill.SkillId,
                    ExperienceYears  = req.ExperienceYears,
                    ProficiencyLevel = "Intermediate",
                    IsPrimary        = true,
                    SourceSystem     = "RMG",
                    CreatedAt        = DateTime.UtcNow,
                    UpdatedAt        = DateTime.UtcNow
                });
            }
        }

        // Seed initial opportunity if provided
        if (!string.IsNullOrWhiteSpace(req.Opportunity))
        {
            var oppId = Guid.NewGuid();
            var opp = new Opportunity
            {
                OpportunityId   = oppId,
                EmployeeId      = employee.EmployeeId,
                EmployeeNumber  = employee.EmployeeNumber,
                OpportunityName = req.Opportunity,
                OpportunityDate = ParseDate(req.AllocationDate) ?? benchStatus.BenchStartDate,
                Stage           = req.Stage ?? "Customer Evaluation",
                Outcome         = req.Stage ?? "Customer Evaluation",
                Notes           = req.Comments,
                Status          = "progress",
                CreatedAt       = DateTime.UtcNow,
                UpdatedAt       = DateTime.UtcNow
            };
            try { _db.Opportunities.Add(opp); } catch { }
        }

        // Seed initial training if provided
        if (!string.IsNullOrWhiteSpace(req.TrainingName))
        {
            var trainId = Guid.NewGuid();
            var tr = new Training
            {
                TrainingId      = trainId,
                EmployeeId      = employee.EmployeeId,
                EmployeeNumber  = employee.EmployeeNumber,
                TrainingTopic   = req.TrainingName,
                StartDate       = ParseDate(req.TrainingStartDate) ?? benchStatus.BenchStartDate,
                CompletionDate  = ParseDate(req.TrainingCompletionDate),
                Status          = req.TrainingStatus ?? "Not started",
                AssignedBy      = req.TrainingAssignedBy,
                Notes           = req.TrainingDescription,
                CreatedAt       = DateTime.UtcNow,
                UpdatedAt       = DateTime.UtcNow
            };
            try { _db.Trainings.Add(tr); } catch { }
        }

        await _db.SaveChangesAsync(ct);

        return employee.EmployeeNumber;
    }

    // ─────────────────────────────────────────────────────────────────
    // UPDATE
    // ─────────────────────────────────────────────────────────────────

    public async Task UpdateAsync(string empId, UpdateAssociateRequest req, CancellationToken ct = default)
    {
        var trimmed = empId.Trim();
        var employee = await _db.Employees
            .Include(e => e.BenchStatuses)
            .Include(e => e.Skills).ThenInclude(es => es.Skill)
            .Include(e => e.Competencies)
            .FirstOrDefaultAsync(e => e.EmployeeNumber == trimmed || e.EmployeeId.ToString() == trimmed, ct)
            ?? throw new KeyNotFoundException($"Employee '{empId}' not found.");

        var nameParts = (req.Name ?? "").Trim().Split(' ', 2);
        employee.FirstName       = nameParts.Length > 0 ? nameParts[0] : employee.FirstName;
        employee.LastName        = nameParts.Length > 1 ? nameParts[1] : employee.LastName;
        employee.Email           = req.Email?.Trim() ?? employee.Email;
        employee.Grade           = req.Grade ?? employee.Grade;
        employee.ExperienceYears = req.ExperienceYears ?? employee.ExperienceYears;
        employee.Location        = req.Location ?? employee.Location;
        employee.UpdatedAt       = DateTime.UtcNow;

        var bench = employee.BenchStatuses.FirstOrDefault();
        if (bench is not null)
        {
            bench.Status               = NormalizeStatusToDb(req.Status);
            bench.BenchStartDate       = ParseDate(req.BenchStartDate) ?? bench.BenchStartDate;
            bench.IsCurrentlyAvailable = req.Status.Equals("Available", StringComparison.OrdinalIgnoreCase);
            bench.Reason               = req.Comments ?? bench.Reason;
            bench.UpdatedAt            = DateTime.UtcNow;
        }

        if (req.PracticeId.HasValue && req.PracticeId.Value > 0)
        {
            var comp = employee.Competencies.FirstOrDefault();
            if (comp is not null)
            {
                comp.CompetencyId = req.PracticeId.Value;
                comp.UpdatedAt    = DateTime.UtcNow;
            }
            else
            {
                _db.EmployeeCompetencies.Add(new EmployeeCompetency
                {
                    EmployeeId   = employee.EmployeeId,
                    CompetencyId = req.PracticeId.Value,
                    SourceSystem = "RMG",
                    CreatedAt    = DateTime.UtcNow,
                    UpdatedAt    = DateTime.UtcNow
                });
            }
        }

        await _db.SaveChangesAsync(ct);
    }

    // ─────────────────────────────────────────────────────────────────
    // BULK UPSERT
    // ─────────────────────────────────────────────────────────────────

    public async Task<BulkImportResultDto> BulkUpsertAsync(List<CreateAssociateRequest> rows, CancellationToken ct = default)
    {
        int created = 0, updated = 0, skipped = 0;
        var errors = new List<BulkImportErrorDto>();

        foreach (var req in rows)
        {
            try
            {
                var trimmed = req.EmpId?.Trim();
                if (string.IsNullOrWhiteSpace(trimmed))
                {
                    skipped++;
                    continue;
                }

                if (await ExistsAsync(trimmed, ct))
                {
                    await UpdateAsync(trimmed, new UpdateAssociateRequest(
                        req.Name ?? "", req.Phone, req.Email, req.Status, req.Grade,
                        req.BenchStartDate, req.LwdDate, req.AllocationDate,
                        req.ExperienceYears, req.Skills, req.Location,
                        req.ReleasedCustomer, req.Opportunity, req.Stage,
                        req.Comments, req.PracticeId, req.SubPracticeId
                    ), ct);
                    updated++;
                }
                else
                {
                    await CreateAsync(req, ct);
                    created++;
                }
            }
            catch (Exception ex)
            {
                errors.Add(new BulkImportErrorDto(req.EmpId ?? "", req.Name ?? "", ex.Message));
            }
        }

        return new BulkImportResultDto(created, updated, skipped, errors);
    }

    // ─────────────────────────────────────────────────────────────────
    // MAPPERS & HELPERS
    // ─────────────────────────────────────────────────────────────────

    private static string NormalizeStatusToDb(string? status) =>
        status?.ToLowerInvariant() switch
        {
            "available" => "BENCH",
            "allocated" => "ALLOCATED",
            "proposed"  => "PROPOSED",
            "rif"       => "RIF",
            "rif initiated" => "RIF Initiated",
            _           => status ?? "BENCH"
        };

    private static string NormalizeStatusToUi(string? status) =>
        status?.ToUpperInvariant() switch
        {
            "BENCH"     => "Available",
            "ALLOCATED" => "Allocated",
            "PROPOSED"  => "Proposed",
            "AVAILABLE" => "Available",
            _           => status ?? "Available"
        };

    private static int CalcBenchDays(DateOnly? benchStartDate)
    {
        if (benchStartDate is null) return 0;
        var days = DateOnly.FromDateTime(DateTime.UtcNow).DayNumber - benchStartDate.Value.DayNumber;
        return Math.Max(0, days);
    }

    private static string? FormatDate(DateOnly? d) =>
        d.HasValue ? d.Value.ToString("yyyy-MM-dd") : null;

    private static DateOnly? ParseDate(string? s) =>
        DateOnly.TryParse(s, out var d) ? d : null;

    private static AssociateListItemDto MapToListItem(Employee e)
    {
        var bench = e.BenchStatuses.FirstOrDefault();
        var comp  = e.Competencies.FirstOrDefault();
        var proj  = e.Projects.FirstOrDefault(p => p.IsActive) ?? e.Projects.OrderByDescending(p => p.StartDate).FirstOrDefault();
        var skillsStr = string.Join(", ", e.Skills.Where(s => s.Skill != null).Select(s => s.Skill!.SkillName));

        var latestOpp = e.Opportunities?
            .OrderByDescending(o => o.OpportunityDate)
            .ThenByDescending(o => o.CreatedAt)
            .FirstOrDefault();

        var inMemOpp = OpportunityService.GetByAssociate(e.EmployeeNumber).FirstOrDefault();

        var oppTitle = latestOpp?.OpportunityName
                    ?? inMemOpp?.Title
                    ?? proj?.Project?.ProjectName
                    ?? proj?.ProjectRole;

        var oppStage = latestOpp?.Stage
                    ?? inMemOpp?.Stage
                    ?? (proj?.IsActive == true ? "Active" : null);

        return new AssociateListItemDto(
            EmpId:           e.EmployeeNumber,
            Name:            e.FullName,
            Status:          NormalizeStatusToUi(bench?.Status ?? (e.IsActive ? "Available" : "Inactive")),
            Grade:           e.Grade,
            BenchDays:       CalcBenchDays(bench?.BenchStartDate),
            BenchStartDate:  FormatDate(bench?.BenchStartDate),
            Skills:          skillsStr,
            Opportunity:     oppTitle,
            Stage:           oppStage,
            PracticeId:      comp?.CompetencyId,
            PracticeName:    comp?.Competency?.Name,
            SubPracticeId:   comp?.EmployeeCompetencyId,
            SubPracticeName: comp?.SubCompetency,
            AllocationDate:  FormatDate(proj?.StartDate)
        );
    }

    private static AssociateDto MapToDto(Employee e, List<Opportunity>? databaseOpps = null, List<Training>? databaseTrainings = null)
    {
        var bench = e.BenchStatuses.FirstOrDefault();
        var comp  = e.Competencies.FirstOrDefault();
        var proj  = e.Projects.FirstOrDefault(p => p.IsActive) ?? e.Projects.OrderByDescending(p => p.StartDate).FirstOrDefault();
        var skillsStr = string.Join(", ", e.Skills.Where(s => s.Skill != null).Select(s => s.Skill!.SkillName));

        var opps = e.Projects.Select(p => new OpportunityDto(
            Id:          Guid.NewGuid(),
            AssociateId: e.EmployeeNumber,
            Title:       p.Project?.ProjectName ?? p.ProjectRole ?? "Project Allocation",
            Date:        FormatDate(p.StartDate),
            Stage:       p.IsActive ? "Active" : "Completed",
            Outcome:     p.IsBillable ? "Billable" : "Non-billable",
            Description: p.ProjectRole,
            Status:      p.IsActive ? "progress" : "selected",
            Badges:      string.IsNullOrEmpty(p.ProjectRole) ? [] : [p.ProjectRole],
            CreatedAt:   DateTime.UtcNow,
            UpdatedAt:   DateTime.UtcNow
        )).ToList();

        // Include opportunities from DB
        var sourceOpps = databaseOpps ?? e.Opportunities?.ToList() ?? [];
        var dbOpps = sourceOpps.Select(o => new OpportunityDto(
            Id:          o.OpportunityId,
            AssociateId: e.EmployeeNumber,
            Title:       o.OpportunityName,
            Date:        FormatDate(o.OpportunityDate),
            Stage:       o.Stage,
            Outcome:     o.Outcome,
            Description: o.Notes,
            Status:      o.Status ?? "progress",
            Badges:      string.IsNullOrWhiteSpace(o.Stage) ? [] : [o.Stage],
            CreatedAt:   o.CreatedAt,
            UpdatedAt:   o.UpdatedAt
        )).ToList();
        opps.AddRange(dbOpps);

        // Include in-memory opportunities (avoid duplicates)
        foreach (var inMem in OpportunityService.GetByAssociate(e.EmployeeNumber))
        {
            if (!opps.Any(o => o.Id == inMem.Id || (o.Title == inMem.Title && o.Date == inMem.Date)))
                opps.Add(inMem);
        }

        // Include trainings from DB
        var sourceTrainings = databaseTrainings ?? e.Trainings?.ToList() ?? [];
        var trainings = sourceTrainings.Select(t => new TrainingDto(
            Id:             t.TrainingId,
            AssociateId:    e.EmployeeNumber,
            Title:          t.TrainingTopic,
            Date:           FormatDate(t.StartDate),
            CompletionDate: FormatDate(t.CompletionDate),
            Status:         t.Status,
            AssignedBy:     t.AssignedBy,
            Description:    t.Notes,
            Badges:         string.IsNullOrWhiteSpace(t.Status) ? [] : [t.Status],
            CreatedAt:      t.CreatedAt,
            UpdatedAt:      t.UpdatedAt
        )).ToList();

        // Include in-memory trainings (avoid duplicates)
        foreach (var inMem in TrainingService.GetByAssociate(e.EmployeeNumber))
        {
            if (!trainings.Any(t => t.Id == inMem.Id || (t.Title == inMem.Title && t.Date == inMem.Date)))
                trainings.Add(inMem);
        }

        // Determine current opportunity and stage
        var latestDbOpp = sourceOpps.OrderByDescending(o => o.OpportunityDate).ThenByDescending(o => o.CreatedAt).FirstOrDefault();
        var inMemOpp = OpportunityService.GetByAssociate(e.EmployeeNumber).FirstOrDefault();
        var explicitOpp = opps.FirstOrDefault(o => o.Title != "Project Allocation");

        var currentOpportunity = latestDbOpp?.OpportunityName
                              ?? inMemOpp?.Title
                              ?? explicitOpp?.Title
                              ?? proj?.Project?.ProjectName
                              ?? proj?.ProjectRole;

        var currentStage = latestDbOpp?.Stage
                        ?? inMemOpp?.Stage
                        ?? explicitOpp?.Stage
                        ?? (proj?.IsActive == true ? "Active" : null);

        return new AssociateDto(
            EmpId:            e.EmployeeNumber,
            Name:             e.FullName,
            Phone:            null,
            Email:            e.Email,
            Status:           NormalizeStatusToUi(bench?.Status ?? (e.IsActive ? "Available" : "Inactive")),
            Grade:            e.Grade,
            BenchStartDate:   FormatDate(bench?.BenchStartDate),
            LwdDate:          null,
            AllocationDate:   FormatDate(proj?.StartDate),
            ExperienceYears:  e.ExperienceYears,
            Skills:           skillsStr,
            Location:         e.Location,
            ReleasedCustomer: null,
            Opportunity:      currentOpportunity,
            Stage:            currentStage,
            Training:         trainings.FirstOrDefault()?.Title,
            Comments:         bench?.Reason,
            PracticeId:       comp?.CompetencyId,
            PracticeName:     comp?.Competency?.Name,
            SubPracticeId:    comp?.EmployeeCompetencyId,
            SubPracticeName:  comp?.SubCompetency,
            BenchDays:        CalcBenchDays(bench?.BenchStartDate),
            UpdatedAt:        e.UpdatedAt,
            Opportunities:    opps,
            Trainings:        trainings
        );
    }
}
