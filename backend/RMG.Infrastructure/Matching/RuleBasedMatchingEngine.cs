using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using RMG.Application.DTOs;
using RMG.Application.Interfaces;
using RMG.Domain.Entities;
using RMG.Infrastructure.Data;
using System.Text.Json;

namespace RMG.Infrastructure.Matching;

/// <summary>
/// Deterministic, rule-based candidate matching engine mapped to RMGPortalDB schema.
///
/// SCORING WEIGHTS:
///   Skill Match       50%  — required skills + experience vs requirement skills
///   Experience Match  20%  — candidate's total experience vs required min/max
///   Resume Match      15%  — keyword & skill relevance in resume text/profile
///   Availability      10%  — candidate availability vs RequiredByDate
///   Bench Duration     5%  — priority to associates who have been on bench longer
/// </summary>
public sealed class RuleBasedMatchingEngine : IMatchingEngine
{
    private readonly RmgDbContext _db;
    private readonly ILogger<RuleBasedMatchingEngine> _logger;
    private readonly double _wSkill;
    private readonly double _wExperience;
    private readonly double _wResume;
    private readonly double _wAvailability;
    private readonly double _wBench;

    public RuleBasedMatchingEngine(
        RmgDbContext db,
        IConfiguration configuration,
        ILogger<RuleBasedMatchingEngine> logger)
    {
        _db = db;
        _logger = logger;

        _wSkill         = configuration.GetValue<double>("MatchingWeights:Skill",         0.50);
        _wExperience    = configuration.GetValue<double>("MatchingWeights:Experience",     0.20);
        _wResume        = configuration.GetValue<double>("MatchingWeights:Resume",         0.15);
        _wAvailability  = configuration.GetValue<double>("MatchingWeights:Availability",  0.10);
        _wBench         = configuration.GetValue<double>("MatchingWeights:BenchDuration", 0.05);
    }

    public async Task<List<MatchResultDto>> RunAsync(
        int requirementId,
        bool persist = true,
        CancellationToken ct = default)
    {
        _logger.LogInformation("Matching started for RequirementId {RequirementId}", requirementId);

        var requirement = await _db.Requirements
            .Include(r => r.RequiredSkills).ThenInclude(rs => rs.Skill)
            .FirstOrDefaultAsync(r => r.RequirementId == requirementId, ct)
            ?? throw new KeyNotFoundException($"Requirement {requirementId} not found.");

        var requiredSkills = requirement.RequiredSkills.ToList();

        // Candidates: Active employees on bench / available
        var candidates = await _db.Employees
            .Include(e => e.BenchStatuses)
            .Include(e => e.Skills).ThenInclude(es => es.Skill)
            .Where(e => e.IsActive)
            .ToListAsync(ct);

        // Filter to those currently available or on bench
        var availableCandidates = candidates.Where(e =>
        {
            var bench = e.BenchStatuses.FirstOrDefault();
            if (bench is null) return true;
            return bench.IsCurrentlyAvailable || bench.Status.Equals("BENCH", StringComparison.OrdinalIgnoreCase);
        }).ToList();

        // If no bench employees, evaluate all active candidates as fallback
        if (availableCandidates.Count == 0)
            availableCandidates = candidates;

        var scored = new List<(Employee candidate, ScoringBreakdown scores)>();

        foreach (var candidate in availableCandidates)
        {
            var breakdown = ScoreCandidate(candidate, requirement, requiredSkills);
            scored.Add((candidate, breakdown));
        }

        // Rank from BEST to WORST
        scored = [.. scored.OrderByDescending(x => x.scores.FinalScore)];

        var results = scored.Select((item, index) =>
        {
            var (c, s) = item;
            var bench = c.BenchStatuses.FirstOrDefault();
            return new MatchResultDto(
                Rank:              index + 1,
                EmployeeId:        c.EmployeeNumber,
                FullName:          c.FullName,
                Grade:             c.Grade,
                Location:          c.Location,
                ExperienceYears:   c.ExperienceYears,
                BenchDays:         CalcBenchDays(bench?.BenchStartDate),
                Status:            bench?.Status ?? (c.IsActive ? "Available" : "Inactive"),
                FinalScore:        Math.Round(s.FinalScore, 2),
                SkillScore:        Math.Round(s.SkillScore, 2),
                ExperienceScore:   Math.Round(s.ExperienceScore, 2),
                ResumeScore:       Math.Round(s.ResumeScore, 2),
                AvailabilityScore: Math.Round(s.AvailabilityScore, 2),
                BenchScore:        Math.Round(s.BenchScore, 2),
                MatchedSkills:     s.MatchedSkills,
                MissingSkills:     s.MissingSkills,
                MatchBand:         s.FinalScore >= 80 ? "BEST" : s.FinalScore >= 50 ? "GOOD" : "WEAK",
                GeneratedAt:       DateTime.UtcNow
            );
        }).ToList();

        if (persist)
        {
            await PersistResultsAsync(requirementId, results, scored, ct);
        }

        return results;
    }

    private ScoringBreakdown ScoreCandidate(
        Employee candidate,
        Requirement requirement,
        List<RequirementSkill> requiredSkills)
    {
        var candidateSkills = candidate.Skills.ToList();
        var matchedSkills   = new List<string>();
        var missingSkills   = new List<string>();

        // 1. Skill Score (50%)
        double rawSkillScore = 0;
        double totalWeight = requiredSkills.Sum(rs => (double)(rs.Weight ?? 10));
        if (totalWeight <= 0) totalWeight = Math.Max(1, requiredSkills.Count * 10);

        bool missingAnyMandatory = false;

        foreach (var rs in requiredSkills)
        {
            var skillName = rs.Skill?.SkillName ?? $"Skill #{rs.SkillId}";
            var weight = (double)(rs.Weight ?? 10);

            var candSkill = candidateSkills.FirstOrDefault(cs =>
                cs.SkillId == rs.SkillId ||
                (cs.Skill != null && cs.Skill.SkillName.Equals(skillName, StringComparison.OrdinalIgnoreCase)));

            if (candSkill != null)
            {
                matchedSkills.Add(skillName);
                double expRatio = 1.0;
                if (rs.MinimumExperienceYears.HasValue && rs.MinimumExperienceYears.Value > 0)
                {
                    var candExp = (double)(candSkill.ExperienceYears ?? candidate.ExperienceYears ?? 0);
                    expRatio = Math.Clamp(candExp / (double)rs.MinimumExperienceYears.Value, 0.4, 1.0);
                }
                rawSkillScore += (weight / totalWeight) * 100 * expRatio;
            }
            else
            {
                missingSkills.Add(skillName);
                if (rs.IsMandatory)
                {
                    missingAnyMandatory = true;
                }
            }
        }

        if (requiredSkills.Count == 0) rawSkillScore = 75; // baseline if no specific skills listed
        if (missingAnyMandatory) rawSkillScore *= 0.5;      // penalize missing mandatory

        // 2. Experience Score (20%)
        double expScore = 50;
        var candTotalExp = (double)(candidate.ExperienceYears ?? 0);
        var minExp = (double)(requirement.ExperienceMin ?? 0);
        var maxExp = (double)(requirement.ExperienceMax ?? 15);

        if (candTotalExp >= minExp && candTotalExp <= maxExp + 2)
            expScore = 100;
        else if (candTotalExp < minExp && minExp > 0)
            expScore = Math.Clamp((candTotalExp / minExp) * 100, 20, 90);
        else if (candTotalExp > maxExp)
            expScore = 85; // slightly overqualified

        // 3. Resume Score (15%)
        // Keyword proxy from designation, location match, and matched skill count
        double resumeScore = 50;
        if (matchedSkills.Count > 0 && requiredSkills.Count > 0)
        {
            resumeScore = ((double)matchedSkills.Count / requiredSkills.Count) * 100;
        }
        if (!string.IsNullOrEmpty(requirement.Location) &&
            !string.IsNullOrEmpty(candidate.Location) &&
            candidate.Location.Contains(requirement.Location, StringComparison.OrdinalIgnoreCase))
        {
            resumeScore = Math.Min(100, resumeScore + 10);
        }

        // 4. Availability Score (10%)
        double availScore = 100;
        var bench = candidate.BenchStatuses.FirstOrDefault();
        if (bench is not null && !bench.IsCurrentlyAvailable)
            availScore = 40;

        // 5. Bench Duration Score (5%)
        double benchScore = 40;
        var benchDays = CalcBenchDays(bench?.BenchStartDate);
        if (benchDays >= 60) benchScore = 100;
        else if (benchDays >= 30) benchScore = 80;
        else if (benchDays >= 14) benchScore = 60;

        double finalScore =
            (_wSkill * rawSkillScore) +
            (_wExperience * expScore) +
            (_wResume * resumeScore) +
            (_wAvailability * availScore) +
            (_wBench * benchScore);

        return new ScoringBreakdown(
            FinalScore:        finalScore,
            SkillScore:        rawSkillScore,
            ExperienceScore:   expScore,
            ResumeScore:       resumeScore,
            AvailabilityScore: availScore,
            BenchScore:        benchScore,
            MatchedSkills:     matchedSkills,
            MissingSkills:     missingSkills
        );
    }

    private async Task PersistResultsAsync(
        int requirementId,
        List<MatchResultDto> results,
        List<(Employee candidate, ScoringBreakdown scores)> scored,
        CancellationToken ct)
    {
        // Remove prior matches for requirement
        var existing = await _db.RequirementMatches.Where(m => m.RequirementId == requirementId).ToListAsync(ct);
        if (existing.Count > 0)
        {
            _db.RequirementMatches.RemoveRange(existing);
            await _db.SaveChangesAsync(ct);
        }

        foreach (var (cand, breakdown) in scored)
        {
            var res = results.First(r => r.EmployeeId == cand.EmployeeNumber);
            _db.RequirementMatches.Add(new RequirementMatch
            {
                RequirementId     = requirementId,
                EmployeeId        = cand.EmployeeId,
                FinalScore        = (decimal)res.FinalScore,
                SkillScore        = (decimal)res.SkillScore,
                ExperienceScore   = (decimal)res.ExperienceScore,
                ResumeScore       = (decimal)res.ResumeScore,
                AvailabilityScore = (decimal)res.AvailabilityScore,
                BenchScore        = (decimal)res.BenchScore,
                Rank              = res.Rank,
                MatchedSkills     = JsonSerializer.Serialize(res.MatchedSkills),
                MissingSkills     = JsonSerializer.Serialize(res.MissingSkills),
                GeneratedAt       = DateTime.UtcNow
            });
        }

        await _db.SaveChangesAsync(ct);
    }

    private static int CalcBenchDays(DateOnly? benchStartDate)
    {
        if (benchStartDate is null) return 0;
        var days = DateOnly.FromDateTime(DateTime.UtcNow).DayNumber - benchStartDate.Value.DayNumber;
        return Math.Max(0, days);
    }

    private sealed record ScoringBreakdown(
        double FinalScore,
        double SkillScore,
        double ExperienceScore,
        double ResumeScore,
        double AvailabilityScore,
        double BenchScore,
        List<string> MatchedSkills,
        List<string> MissingSkills
    );
}
