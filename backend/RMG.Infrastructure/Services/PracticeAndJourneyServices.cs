using Microsoft.EntityFrameworkCore;
using RMG.Application.DTOs;
using RMG.Application.Interfaces;
using RMG.Domain.Entities;
using RMG.Infrastructure.Data;
using System.Collections.Concurrent;

namespace RMG.Infrastructure.Services;

/// <summary>
/// Practice service mapping to dbo.Competency and dbo.EmployeeCompetency.
/// </summary>
public sealed class PracticeService : IPracticeService
{
    private readonly RmgDbContext _db;
    public PracticeService(RmgDbContext db) => _db = db;

    public async Task<List<PracticeDto>> GetAllAsync(CancellationToken ct = default)
    {
        var competencies = await _db.Competencies
            .Where(c => c.IsActive)
            .OrderBy(c => c.Name)
            .ToListAsync(ct);

        return competencies.Select(c => new PracticeDto(c.CompetencyId, c.Name, c.IsActive)).ToList();
    }

    public async Task<List<SubPracticeDto>> GetSubPracticesAsync(int practiceId, CancellationToken ct = default)
    {
        var query = _db.EmployeeCompetencies.AsQueryable();
        if (practiceId > 0)
        {
            query = query.Where(ec => ec.CompetencyId == practiceId);
        }

        var subs = await query
            .Where(ec => !string.IsNullOrEmpty(ec.SubCompetency))
            .Select(ec => new { ec.CompetencyId, ec.SubCompetency })
            .Distinct()
            .OrderBy(s => s.SubCompetency)
            .ToListAsync(ct);

        return subs.Select((item, idx) => new SubPracticeDto(idx + 1, item.CompetencyId, item.SubCompetency!, true)).ToList();
    }
}

/// <summary>
/// Manages associate opportunities/project journeys.
/// </summary>
public sealed class OpportunityService : IOpportunityService
{
    private readonly RmgDbContext _db;
    // In-memory backing store for interactive journey tracking alongside EmployeeProject
    private static readonly ConcurrentDictionary<Guid, OpportunityDto> _store = new();

    public OpportunityService(RmgDbContext db) => _db = db;

    public Task<OpportunityDto> CreateAsync(CreateOpportunityRequest req, CancellationToken ct = default)
    {
        var id = Guid.NewGuid();
        var opp = new OpportunityDto(
            Id:          id,
            AssociateId: req.AssociateId,
            Title:       req.Title,
            Date:        req.Date,
            Stage:       req.Stage,
            Outcome:     req.Outcome,
            Description: req.Description,
            Status:      DeriveStatus(req.Stage),
            Badges:      string.IsNullOrWhiteSpace(req.Stage) ? [] : [req.Stage],
            CreatedAt:   DateTime.UtcNow,
            UpdatedAt:   DateTime.UtcNow
        );

        _store[id] = opp;
        return Task.FromResult(opp);
    }

    public Task<OpportunityDto?> UpdateAsync(Guid id, UpdateOpportunityRequest req, CancellationToken ct = default)
    {
        if (!_store.TryGetValue(id, out var existing))
            return Task.FromResult<OpportunityDto?>(null);

        var updated = existing with
        {
            Title       = req.Title,
            Date        = req.Date,
            Stage       = req.Stage,
            Outcome     = req.Outcome,
            Description = req.Description,
            Status      = DeriveStatus(req.Stage),
            Badges      = string.IsNullOrWhiteSpace(req.Stage) ? [] : [req.Stage],
            UpdatedAt   = DateTime.UtcNow
        };

        _store[id] = updated;
        return Task.FromResult<OpportunityDto?>(updated);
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

    public Task<TrainingDto> CreateAsync(CreateTrainingRequest req, CancellationToken ct = default)
    {
        var id = Guid.NewGuid();
        var status = req.Status ?? "Not started";
        var training = new TrainingDto(
            Id:             id,
            AssociateId:    req.AssociateId,
            Title:          req.Title,
            Date:           req.Date,
            CompletionDate: req.CompletionDate,
            Status:         status,
            AssignedBy:     req.AssignedBy,
            Description:    req.Description,
            Badges:         string.IsNullOrWhiteSpace(status) ? [] : [status],
            CreatedAt:      DateTime.UtcNow,
            UpdatedAt:      DateTime.UtcNow
        );

        _store[id] = training;
        return Task.FromResult(training);
    }

    public Task<TrainingDto?> UpdateAsync(Guid id, UpdateTrainingRequest req, CancellationToken ct = default)
    {
        if (!_store.TryGetValue(id, out var existing))
            return Task.FromResult<TrainingDto?>(null);

        var status = req.Status ?? existing.Status;
        var updated = existing with
        {
            Title          = req.Title,
            Date           = req.Date,
            CompletionDate = req.CompletionDate,
            Status         = status,
            AssignedBy     = req.AssignedBy,
            Description    = req.Description,
            Badges         = string.IsNullOrWhiteSpace(status) ? [] : [status],
            UpdatedAt      = DateTime.UtcNow
        };

        _store[id] = updated;
        return Task.FromResult<TrainingDto?>(updated);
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
