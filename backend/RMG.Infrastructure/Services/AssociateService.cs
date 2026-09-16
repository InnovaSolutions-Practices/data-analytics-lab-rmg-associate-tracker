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
    private readonly IPracticeService _practiceService;

    public AssociateService(RmgDbContext db, IPracticeService practiceService)
    {
        _db = db;
        _practiceService = practiceService;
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
                .AsNoTracking()
                .AsSplitQuery()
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
                .AsNoTracking()
                .AsSplitQuery()
                .Include(e => e.BenchStatuses)
                .Include(e => e.Skills).ThenInclude(es => es.Skill)
                .Include(e => e.Competencies).ThenInclude(ec => ec.Competency)
                .Include(e => e.Projects).ThenInclude(ep => ep.Project)
                .OrderBy(e => e.FirstName)
                .ThenBy(e => e.LastName)
                .ToListAsync(ct);
        }

        Dictionary<int, List<SubPracticeDto>> subPracticesByPractice = [];
        try
        {
            var allSubs = await _practiceService.GetSubPracticesAsync(0, ct);
            subPracticesByPractice = allSubs
                .GroupBy(s => s.PracticeId)
                .ToDictionary(g => g.Key, g => g.ToList());
        }
        catch { }

        return rows.Select(e => MapToListItem(e, subPracticesByPractice)).ToList();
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

        int? subPracticeId = null;
        var comp = e.Competencies.FirstOrDefault();
        if (comp?.CompetencyId > 0 && !string.IsNullOrWhiteSpace(comp.SubCompetency))
        {
            subPracticeId = await ResolveSubPracticeIdAsync(comp.CompetencyId, comp.SubCompetency, ct);
        }

        return MapToDto(e, dbOpps, dbTrainings, subPracticeId);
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

        string? resolvedSubPractice = await ResolveSubPracticeNameAsync(req.PracticeId, req.SubPracticeId, req.SubPracticeName, ct);

        if (req.PracticeId.HasValue && req.PracticeId.Value > 0)
        {
            var comp = employee.Competencies.FirstOrDefault();
            if (comp is not null)
            {
                comp.CompetencyId  = req.PracticeId.Value;
                comp.SubCompetency = resolvedSubPractice;
                comp.UpdatedAt     = DateTime.UtcNow;
            }
            else
            {
                _db.EmployeeCompetencies.Add(new EmployeeCompetency
                {
                    EmployeeId    = employee.EmployeeId,
                    CompetencyId  = req.PracticeId.Value,
                    SubCompetency = resolvedSubPractice,
                    SourceSystem  = "RMG",
                    CreatedAt     = DateTime.UtcNow,
                    UpdatedAt     = DateTime.UtcNow
                });
            }
        }
        else if (req.PracticeId is null or 0)
        {
            var comp = employee.Competencies.FirstOrDefault();
            if (comp is not null)
            {
                comp.SubCompetency = null;
                comp.UpdatedAt     = DateTime.UtcNow;
            }
        }

        await _db.SaveChangesAsync(ct);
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

    private async Task<string?> ResolveSubPracticeNameAsync(int? practiceId, int? subPracticeId, string? subPracticeName, CancellationToken ct)
    {
        if (!string.IsNullOrWhiteSpace(subPracticeName))
            return subPracticeName.Trim();

        if (practiceId.HasValue && practiceId.Value > 0 && subPracticeId.HasValue && subPracticeId.Value > 0)
        {
            var subs = await _practiceService.GetSubPracticesAsync(practiceId.Value, ct);
            var match = subs.FirstOrDefault(s => s.Id == subPracticeId.Value);
            if (match != null)
                return match.Name;
        }

        return null;
    }

    private async Task<int?> ResolveSubPracticeIdAsync(int? practiceId, string? subPracticeName, CancellationToken ct)
    {
        if (!practiceId.HasValue || practiceId.Value <= 0 || string.IsNullOrWhiteSpace(subPracticeName))
            return null;

        var subs = await _practiceService.GetSubPracticesAsync(practiceId.Value, ct);
        var match = subs.FirstOrDefault(s => string.Equals(s.Name, subPracticeName.Trim(), StringComparison.OrdinalIgnoreCase));
        return match?.Id;
    }

    private static AssociateListItemDto MapToListItem(Employee e, Dictionary<int, List<SubPracticeDto>>? subPracticesByPractice = null)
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

        int? subPracticeId = null;
        if (comp?.CompetencyId > 0 && !string.IsNullOrWhiteSpace(comp.SubCompetency) && subPracticesByPractice != null && subPracticesByPractice.TryGetValue(comp.CompetencyId, out var subs))
        {
            var match = subs.FirstOrDefault(s => string.Equals(s.Name, comp.SubCompetency.Trim(), StringComparison.OrdinalIgnoreCase));
            subPracticeId = match?.Id;
        }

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
            SubPracticeId:   subPracticeId,
            SubPracticeName: comp?.SubCompetency,
            AllocationDate:  FormatDate(proj?.StartDate)
        );
    }

    private static AssociateDto MapToDto(Employee e, List<Opportunity>? databaseOpps = null, List<Training>? databaseTrainings = null, int? resolvedSubPracticeId = null)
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
            SubPracticeId:    resolvedSubPracticeId,
            SubPracticeName:  comp?.SubCompetency,
            BenchDays:        CalcBenchDays(bench?.BenchStartDate),
            UpdatedAt:        e.UpdatedAt,
            Opportunities:    opps,
            Trainings:        trainings
        );
    }
}
