using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using RMG.Application.DTOs;
using RMG.Application.Interfaces;
using RMG.Domain.Entities;
using RMG.Infrastructure.Data;

namespace RMG.Api.Controllers;

// ─────────────────────────────────────────────────────────────────────
// PRACTICES
// ─────────────────────────────────────────────────────────────────────

[ApiController]
[Route("api/practices")]
public sealed class PracticesController : ControllerBase
{
    private readonly IPracticeService _practices;
    public PracticesController(IPracticeService practices) => _practices = practices;

    /// <summary>GET /api/practices</summary>
    [HttpGet]
    [ProducesResponseType(typeof(List<PracticeDto>), 200)]
    public async Task<IActionResult> GetAll(CancellationToken ct)
        => Ok(await _practices.GetAllAsync(ct));
}

// ─────────────────────────────────────────────────────────────────────
// SUB-PRACTICES
// ─────────────────────────────────────────────────────────────────────

[ApiController]
[Route("api/sub-practices")]
public sealed class SubPracticesController : ControllerBase
{
    private readonly IPracticeService _practices;
    public SubPracticesController(IPracticeService practices) => _practices = practices;

    /// <summary>GET /api/sub-practices?practiceId=1 or GET /api/sub-practices</summary>
    [HttpGet]
    [ProducesResponseType(typeof(List<SubPracticeDto>), 200)]
    public async Task<IActionResult> GetByPractice([FromQuery] int? practiceId, CancellationToken ct)
    {
        return Ok(await _practices.GetSubPracticesAsync(practiceId ?? 0, ct));
    }
}

// ─────────────────────────────────────────────────────────────────────
// OPPORTUNITIES
// ─────────────────────────────────────────────────────────────────────

[ApiController]
[Route("api/opportunities")]
public sealed class OpportunitiesController : ControllerBase
{
    private readonly IOpportunityService _opportunities;
    public OpportunitiesController(IOpportunityService opportunities) => _opportunities = opportunities;

    /// <summary>POST /api/opportunities</summary>
    [HttpPost]
    [ProducesResponseType(typeof(OpportunityDto), 201)]
    public async Task<IActionResult> Create([FromBody] CreateOpportunityRequest request, CancellationToken ct)
    {
        var result = await _opportunities.CreateAsync(request, ct);
        return Created($"/api/opportunities/{result.Id}", result);
    }

    /// <summary>PUT /api/opportunities/:id</summary>
    [HttpPut("{id:guid}")]
    [ProducesResponseType(typeof(OpportunityDto), 200)]
    [ProducesResponseType(404)]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateOpportunityRequest request, CancellationToken ct)
    {
        var result = await _opportunities.UpdateAsync(id, request, ct);
        return result is null ? NotFound() : Ok(result);
    }
}

// ─────────────────────────────────────────────────────────────────────
// TRAININGS
// ─────────────────────────────────────────────────────────────────────

[ApiController]
[Route("api/trainings")]
public sealed class TrainingsController : ControllerBase
{
    private readonly ITrainingService _trainings;
    public TrainingsController(ITrainingService trainings) => _trainings = trainings;

    /// <summary>POST /api/trainings</summary>
    [HttpPost]
    [ProducesResponseType(typeof(TrainingDto), 201)]
    public async Task<IActionResult> Create([FromBody] CreateTrainingRequest request, CancellationToken ct)
    {
        var result = await _trainings.CreateAsync(request, ct);
        return Created($"/api/trainings/{result.Id}", result);
    }

    /// <summary>PUT /api/trainings/:id</summary>
    [HttpPut("{id:guid}")]
    [ProducesResponseType(typeof(TrainingDto), 200)]
    [ProducesResponseType(404)]
    public async Task<IActionResult> Update(Guid id, [FromBody] UpdateTrainingRequest request, CancellationToken ct)
    {
        var result = await _trainings.UpdateAsync(id, request, ct);
        return result is null ? NotFound() : Ok(result);
    }
}

// ─────────────────────────────────────────────────────────────────────
// SKILLS
// ─────────────────────────────────────────────────────────────────────

[ApiController]
[Route("api/skills")]
public sealed class SkillsController : ControllerBase
{
    private readonly ISkillService _skills;
    public SkillsController(ISkillService skills) => _skills = skills;

    /// <summary>GET /api/skills</summary>
    [HttpGet]
    [ProducesResponseType(typeof(List<SkillDto>), 200)]
    public async Task<IActionResult> GetAll(CancellationToken ct)
        => Ok(await _skills.GetAllAsync(ct));
}

// ─────────────────────────────────────────────────────────────────────
// REQUIREMENTS + MATCHING
// ─────────────────────────────────────────────────────────────────────

[ApiController]
[Route("api/requirements")]
public sealed class RequirementsController : ControllerBase
{
    private readonly IMatchingEngine _matching;
    private readonly RmgDbContext _db;

    public RequirementsController(IMatchingEngine matching, RmgDbContext db)
    {
        _matching = matching;
        _db = db;
    }

    /// <summary>GET /api/requirements</summary>
    [HttpGet]
    public async Task<IActionResult> GetAll(CancellationToken ct)
    {
        var reqs = await _db.Requirements
            .Include(r => r.Client)
            .Include(r => r.RequiredSkills).ThenInclude(rs => rs.Skill)
            .OrderByDescending(r => r.CreatedDate)
            .ToListAsync(ct);

        return Ok(reqs.Select(MapDto));
    }

    /// <summary>GET /api/requirements/:id</summary>
    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id, CancellationToken ct)
    {
        var req = await _db.Requirements
            .Include(r => r.Client)
            .Include(r => r.RequiredSkills).ThenInclude(rs => rs.Skill)
            .FirstOrDefaultAsync(r => r.RequirementId == id, ct);
        return req is null ? NotFound() : Ok(MapDto(req));
    }

    /// <summary>POST /api/requirements</summary>
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateRequirementRequest request, CancellationToken ct)
    {
        var req = new Requirement
        {
            RRNumber       = request.RrNumber,
            RoleTitle      = request.RoleTitle,
            Description    = request.Description,
            Location       = request.Location,
            ExperienceMin  = request.ExperienceMin,
            ExperienceMax  = request.ExperienceMax,
            OpenPositions  = request.OpenPositions,
            Priority       = request.Priority,
            RequiredByDate = DateOnly.TryParse(request.RequiredByDate, out var d) ? d : null,
            CreatedBy      = request.CreatedBy,
            Status         = "Open",
            CreatedDate    = DateTime.UtcNow
        };

        foreach (var rs in request.RequiredSkills)
        {
            req.RequiredSkills.Add(new RequirementSkill
            {
                SkillId                = rs.SkillId,
                MinimumExperienceYears = rs.MinimumExperienceYears,
                IsMandatory            = rs.IsMandatory,
                Weight                 = rs.Weight.HasValue ? (decimal)rs.Weight.Value : null,
            });
        }

        _db.Requirements.Add(req);
        await _db.SaveChangesAsync(ct);
        return CreatedAtAction(nameof(GetById), new { id = req.RequirementId }, MapDto(req));
    }

    /// <summary>POST /api/requirements/:id/match — run matching engine</summary>
    [HttpPost("{id:int}/match")]
    [ProducesResponseType(typeof(List<MatchResultDto>), 200)]
    public async Task<IActionResult> RunMatch(int id, CancellationToken ct)
    {
        try
        {
            var results = await _matching.RunAsync(id, persist: true, ct);
            return Ok(results);
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { error = ex.Message });
        }
    }

    /// <summary>GET /api/requirements/:id/matches — retrieve stored match results</summary>
    [HttpGet("{id:int}/matches")]
    [ProducesResponseType(typeof(List<MatchResultDto>), 200)]
    public async Task<IActionResult> GetMatches(int id, CancellationToken ct)
    {
        var matches = await _db.RequirementMatches
            .Where(m => m.RequirementId == id)
            .OrderBy(m => m.Rank)
            .Join(_db.Employees.Include(e => e.BenchStatuses),
                  m => m.EmployeeId,
                  e => e.EmployeeId,
                  (m, e) => new { m, e })
            .ToListAsync(ct);

        var results = matches.Select(x =>
        {
            var bench = x.e.BenchStatuses.FirstOrDefault();
            return new MatchResultDto(
                Rank:              x.m.Rank,
                EmployeeId:        x.e.EmployeeNumber,
                FullName:          x.e.FullName,
                Grade:             x.e.Grade,
                Location:          x.e.Location,
                ExperienceYears:   x.e.ExperienceYears,
                BenchDays:         BenchDays(bench?.BenchStartDate),
                Status:            bench?.Status ?? (x.e.IsActive ? "Available" : "Inactive"),
                FinalScore:        (double)x.m.FinalScore,
                SkillScore:        (double)x.m.SkillScore,
                ExperienceScore:   (double)x.m.ExperienceScore,
                ResumeScore:       (double)x.m.ResumeScore,
                AvailabilityScore: (double)x.m.AvailabilityScore,
                BenchScore:        (double)x.m.BenchScore,
                MatchedSkills:     DeserializeList(x.m.MatchedSkills),
                MissingSkills:     DeserializeList(x.m.MissingSkills),
                MatchBand:         x.m.FinalScore >= 80 ? "BEST" : x.m.FinalScore >= 50 ? "GOOD" : "WEAK",
                GeneratedAt:       x.m.GeneratedAt
            );
        }).ToList();

        return Ok(results);
    }

    /// <summary>GET /api/requirements/:id/top-candidates?limit=10</summary>
    [HttpGet("{id:int}/top-candidates")]
    public async Task<IActionResult> GetTopCandidates(int id, [FromQuery] int limit = 10, CancellationToken ct = default)
    {
        var matches = await _db.RequirementMatches
            .Where(m => m.RequirementId == id)
            .OrderBy(m => m.Rank)
            .Take(limit)
            .Join(_db.Employees,
                  m => m.EmployeeId,
                  e => e.EmployeeId,
                  (m, e) => new { m, e })
            .ToListAsync(ct);

        return Ok(matches.Select(x => new
        {
            rank        = x.m.Rank,
            employee_id = x.e.EmployeeNumber,
            full_name   = x.e.FullName,
            final_score = x.m.FinalScore,
            match_band  = x.m.FinalScore >= 80 ? "BEST" : x.m.FinalScore >= 50 ? "GOOD" : "WEAK",
        }));
    }

    // ─────────────────────────────────────────────────────────────────
    // HELPERS
    // ─────────────────────────────────────────────────────────────────

    private static int BenchDays(DateOnly? d) =>
        d.HasValue ? Math.Max(0, DateOnly.FromDateTime(DateTime.UtcNow).DayNumber - d.Value.DayNumber) : 0;

    private static List<string> DeserializeList(string? json)
    {
        if (string.IsNullOrWhiteSpace(json)) return [];
        try
        {
            return System.Text.Json.JsonSerializer.Deserialize<List<string>>(json) ?? [];
        }
        catch
        {
            return [];
        }
    }

    private static RequirementDto MapDto(Requirement r) => new(
        r.RequirementId,
        r.RRNumber,
        r.RoleTitle ?? "",
        r.Description,
        r.Location,
        r.ExperienceMin,
        r.ExperienceMax,
        r.OpenPositions ?? 1,
        r.Priority ?? "Medium",
        r.RequiredByDate?.ToString("yyyy-MM-dd"),
        r.Status ?? "Open",
        r.Client?.ClientName,
        r.CreatedBy,
        r.CreatedDate,
        r.RequiredSkills.Select(rs => new RequirementSkillDto(
            rs.RequirementSkillId,
            rs.SkillId,
            rs.Skill?.SkillName ?? "",
            rs.MinimumExperienceYears,
            rs.IsMandatory,
            rs.Weight.HasValue ? (double)rs.Weight.Value : null)).ToList()
    );
}
