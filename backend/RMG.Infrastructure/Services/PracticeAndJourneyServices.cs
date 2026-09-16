using Microsoft.EntityFrameworkCore;
using RMG.Application.DTOs;
using RMG.Application.Interfaces;
using RMG.Domain.Entities;
using RMG.Infrastructure.Data;
using System.Collections.Concurrent;

namespace RMG.Infrastructure.Services;

/// <summary>
/// Practice service mapping to dbo.Competency and dbo.SubPractice with canonical catalog fallback.
/// </summary>
public sealed class PracticeService : IPracticeService
{
    private readonly RmgDbContext _db;
    public PracticeService(RmgDbContext db) => _db = db;

    // Rigid Canonical Practices and SubPractices catalog
    public static readonly Dictionary<int, (string PracticeName, string[] SubPractices)> CanonicalCatalog = new()
    {
        [4] = ("Digital Product Engineering", new[]
        {
            "Experience Engineering (UX/CX)",
            "DevOps & Release Engineering",
            "Legacy",
            "App Development",
            "Applied AI Engineering",
            "Content Management",
            "Project Management"
        }),
        [5] = ("Digital Assurance", new[]
        {
            "Functional Testing",
            "Automation Testing",
            "Performance Testing",
            "Security Testing",
            "AI Powered Test Automation"
        }),
        [6] = ("Cloud & Infrastructure", new[]
        {
            "Cloud Engineering (App + Platform Eng.)",
            "Cloud Infrastructure Services",
            "Cloud Migration & Modernization",
            "Cloud Data & AI",
            "Cloud Integration & Event Streaming",
            "Cloud DevOps & SRE",
            "Cloud Security & Governance",
            "Cloud FinOps",
            "Cybersecurity",
            "Helpdesk & Digital Workplace Services"
        }),
        [7] = ("Data and Analytics", new[]
        {
            "Data Modernization",
            "Data Engineering",
            "Data Visualization & Reporting",
            "Data Science",
            "DataOps"
        }),
        [8] = ("Enterprise Applications", new[]
        {
            "Sales Force",
            "Microsoft D356",
            "Service Now",
            "Pega"
        }),
        [9] = ("Digital Business Consulting", new[]
        {
            "Business Analyst",
            "Industry Experts (SME's)",
            "Buisness Process Operations"
        })
    };

    public async Task<List<PracticeDto>> GetAllAsync(CancellationToken ct = default)
    {
        try
        {
            var competencies = await _db.Competencies
                .Where(c => c.IsActive && c.CompetencyId >= 4 && c.CompetencyId <= 9)
                .OrderBy(c => c.CompetencyId)
                .ToListAsync(ct);

            if (competencies.Count > 0)
            {
                return competencies.Select(c => new PracticeDto(c.CompetencyId, c.Name, c.IsActive)).ToList();
            }
        }
        catch
        {
            // Fall back to canonical catalog
        }

        return CanonicalCatalog.Select(kv => new PracticeDto(kv.Key, kv.Value.PracticeName, true)).ToList();
    }

    public async Task<List<SubPracticeDto>> GetSubPracticesAsync(int practiceId, CancellationToken ct = default)
    {
        try
        {
            var query = _db.SubPractices.Where(sp => sp.IsActive);
            if (practiceId > 0)
            {
                query = query.Where(sp => sp.CompetencyId == practiceId);
            }

            var subs = await query
                .OrderBy(sp => sp.CompetencyId)
                .ThenBy(sp => sp.SubPracticeId)
                .ToListAsync(ct);

            if (subs.Count > 0)
            {
                return subs.Select(sp => new SubPracticeDto(sp.SubPracticeId, sp.CompetencyId, sp.Name, sp.IsActive)).ToList();
            }
        }
        catch
        {
            // Fall back to canonical catalog
        }

        var list = new List<SubPracticeDto>();
        int idCounter = 1;
        foreach (var (compKey, data) in CanonicalCatalog)
        {
            if (practiceId > 0 && compKey != practiceId) continue;
            foreach (var subName in data.SubPractices)
            {
                list.Add(new SubPracticeDto(idCounter++, compKey, subName, true));
            }
        }
        return list;
    }
}

/// <summary>
/// Manages associate opportunities/project journeys.
/// </summary>
public sealed class OpportunityService : IOpportunityService
{
    private readonly RmgDbContext _db;
    private static readonly ConcurrentDictionary<Guid, OpportunityDto> _store = new();

    public OpportunityService(RmgDbContext db) => _db = db;

    public async Task<OpportunityDto> CreateAsync(CreateOpportunityRequest req, CancellationToken ct = default)
    {
        var id = Guid.NewGuid();
        var trimmedEmp = (req.AssociateId ?? "").Trim();
        var emp = await _db.Employees.FirstOrDefaultAsync(e => e.EmployeeNumber == trimmedEmp || e.EmployeeId.ToString() == trimmedEmp, ct);

        var opp = new Opportunity
        {
            OpportunityId   = id,
            EmployeeId      = emp?.EmployeeId ?? 0,
            EmployeeNumber  = emp?.EmployeeNumber ?? trimmedEmp,
            OpportunityName = req.Title,
            OpportunityDate = DateOnly.TryParse(req.Date, out var d) ? d : null,
            Stage           = req.Stage,
            Outcome         = req.Outcome ?? req.Stage,
            Notes           = req.Description,
            Status          = DeriveStatus(req.Stage),
            CreatedAt       = DateTime.UtcNow,
            UpdatedAt       = DateTime.UtcNow
        };

        try
        {
            if (emp != null)
            {
                _db.Opportunities.Add(opp);
                await _db.SaveChangesAsync(ct);
            }
        }
        catch
        {
            // Table may not exist yet if SSMS script has not run
        }

        var dto = new OpportunityDto(
            Id:          id,
            AssociateId: opp.EmployeeNumber,
            Title:       opp.OpportunityName,
            Date:        opp.OpportunityDate.HasValue ? opp.OpportunityDate.Value.ToString("yyyy-MM-dd") : req.Date,
            Stage:       opp.Stage,
            Outcome:     opp.Outcome,
            Description: opp.Notes,
            Status:      opp.Status,
            Badges:      string.IsNullOrWhiteSpace(opp.Stage) ? [] : [opp.Stage],
            CreatedAt:   opp.CreatedAt,
            UpdatedAt:   opp.UpdatedAt
        );

        _store[id] = dto;
        return dto;
    }

    public async Task<OpportunityDto?> UpdateAsync(Guid id, UpdateOpportunityRequest req, CancellationToken ct = default)
    {
        try
        {
            var entity = await _db.Opportunities.FindAsync([id], ct);
            if (entity != null)
            {
                entity.OpportunityName = req.Title;
                entity.OpportunityDate = DateOnly.TryParse(req.Date, out var d) ? d : null;
                entity.Stage           = req.Stage;
                entity.Outcome         = req.Outcome ?? req.Stage;
                entity.Notes           = req.Description;
                entity.Status          = DeriveStatus(req.Stage);
                entity.UpdatedAt       = DateTime.UtcNow;
                await _db.SaveChangesAsync(ct);
            }
        }
        catch { }

        _store.TryGetValue(id, out var existing);
        var updated = new OpportunityDto(
            Id:          id,
            AssociateId: existing?.AssociateId ?? string.Empty,
            Title:       req.Title,
            Date:        req.Date,
            Stage:       req.Stage,
            Outcome:     req.Outcome,
            Description: req.Description,
            Status:      DeriveStatus(req.Stage),
            Badges:      string.IsNullOrWhiteSpace(req.Stage) ? [] : [req.Stage],
            CreatedAt:   existing?.CreatedAt ?? DateTime.UtcNow,
            UpdatedAt:   DateTime.UtcNow
        );

        _store[id] = updated;
        return updated;
    }

    public static List<OpportunityDto> GetByAssociate(string associateId) =>
        _store.Values.Where(o => o.AssociateId == associateId).OrderByDescending(o => o.Date).ToList();

    private static string DeriveStatus(string? stage) =>
        stage?.ToLowerInvariant() switch
        {
            "selected" or "confirmed" => "selected",
            "rejected" or "not cleared" => "rejected",
            _ => "progress"
        };
}

/// <summary>
/// Manages associate trainings journey.
/// </summary>
public sealed class TrainingService : ITrainingService
{
    private readonly RmgDbContext _db;
    private static readonly ConcurrentDictionary<Guid, TrainingDto> _store = new();

    public TrainingService(RmgDbContext db) => _db = db;

    public async Task<TrainingDto> CreateAsync(CreateTrainingRequest req, CancellationToken ct = default)
    {
        var id = Guid.NewGuid();
        var trimmedEmp = (req.AssociateId ?? "").Trim();
        var emp = await _db.Employees.FirstOrDefaultAsync(e => e.EmployeeNumber == trimmedEmp || e.EmployeeId.ToString() == trimmedEmp, ct);

        var status = req.Status ?? "Not started";
        var training = new Training
        {
            TrainingId     = id,
            EmployeeId     = emp?.EmployeeId ?? 0,
            EmployeeNumber = emp?.EmployeeNumber ?? trimmedEmp,
            TrainingTopic  = req.Title,
            StartDate      = DateOnly.TryParse(req.Date, out var sd) ? sd : null,
            CompletionDate = DateOnly.TryParse(req.CompletionDate, out var cd) ? cd : null,
            Status         = status,
            AssignedBy     = req.AssignedBy,
            Notes          = req.Description,
            CreatedAt      = DateTime.UtcNow,
            UpdatedAt      = DateTime.UtcNow
        };

        try
        {
            if (emp != null)
            {
                _db.Trainings.Add(training);
                await _db.SaveChangesAsync(ct);
            }
        }
        catch { }

        var dto = new TrainingDto(
            Id:             id,
            AssociateId:    training.EmployeeNumber,
            Title:          training.TrainingTopic,
            Date:           training.StartDate.HasValue ? training.StartDate.Value.ToString("yyyy-MM-dd") : req.Date,
            CompletionDate: training.CompletionDate.HasValue ? training.CompletionDate.Value.ToString("yyyy-MM-dd") : req.CompletionDate,
            Status:         status,
            AssignedBy:     req.AssignedBy,
            Description:    req.Description,
            Badges:         string.IsNullOrWhiteSpace(status) ? [] : [status],
            CreatedAt:      training.CreatedAt,
            UpdatedAt:      training.UpdatedAt
        );

        _store[id] = dto;
        return dto;
    }

    public async Task<TrainingDto?> UpdateAsync(Guid id, UpdateTrainingRequest req, CancellationToken ct = default)
    {
        try
        {
            var entity = await _db.Trainings.FindAsync([id], ct);
            if (entity != null)
            {
                entity.TrainingTopic  = req.Title;
                entity.StartDate      = DateOnly.TryParse(req.Date, out var sd) ? sd : null;
                entity.CompletionDate = DateOnly.TryParse(req.CompletionDate, out var cd) ? cd : null;
                entity.Status         = req.Status ?? entity.Status;
                entity.AssignedBy     = req.AssignedBy;
                entity.Notes          = req.Description;
                entity.UpdatedAt      = DateTime.UtcNow;
                await _db.SaveChangesAsync(ct);
            }
        }
        catch { }

        _store.TryGetValue(id, out var existing);
        var status = req.Status ?? existing?.Status ?? "Not started";
        var updated = new TrainingDto(
            Id:             id,
            AssociateId:    existing?.AssociateId ?? string.Empty,
            Title:          req.Title,
            Date:           req.Date,
            CompletionDate: req.CompletionDate,
            Status:         status,
            AssignedBy:     req.AssignedBy,
            Description:    req.Description,
            Badges:         string.IsNullOrWhiteSpace(status) ? [] : [status],
            CreatedAt:      existing?.CreatedAt ?? DateTime.UtcNow,
            UpdatedAt:      DateTime.UtcNow
        );

        _store[id] = updated;
        return updated;
    }

    public static List<TrainingDto> GetByAssociate(string associateId) =>
        _store.Values.Where(t => t.AssociateId == associateId).OrderByDescending(t => t.Date).ToList();
}

/// <summary>
/// Manages skills lookup from dbo.Skill.
/// </summary>
public sealed class SkillService : ISkillService
{
    private readonly RmgDbContext _db;
    public SkillService(RmgDbContext db) => _db = db;

    public async Task<List<SkillDto>> GetAllAsync(CancellationToken ct = default)
    {
        return await _db.Skills
            .Where(s => s.IsActive)
            .OrderBy(s => s.SkillName)
            .Select(s => new SkillDto(s.SkillId, s.SkillName, s.Description, s.IsActive))
            .ToListAsync(ct);
    }
}
