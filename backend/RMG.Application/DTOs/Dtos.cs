namespace RMG.Application.DTOs;

// ─────────────────────────────────────────────────────────────────────
// ASSOCIATE DTOs
// All property names are camelCase here; the API layer serializes them
// to snake_case so the existing frontend mappers work without change.
// ─────────────────────────────────────────────────────────────────────

/// <summary>
/// Full associate response — maps to what the frontend's mapAssociateFromDb expects.
/// </summary>
public record AssociateDto(
    string EmpId,
    string Name,
    string? Phone,
    string? Email,
    string Status,
    string? Grade,
    string? BenchStartDate,
    string? LwdDate,
    string? AllocationDate,
    decimal? ExperienceYears,
    string? Skills,               // comma-separated for backwards compat
    string? Location,
    string? ReleasedCustomer,
    string? Opportunity,
    string? Stage,
    string? Training,
    string? Comments,
    int? PracticeId,
    string? PracticeName,
    int? SubPracticeId,
    string? SubPracticeName,
    int BenchDays,
    DateTime UpdatedAt,
    List<OpportunityDto> Opportunities,
    List<TrainingDto> Trainings
);

/// <summary>Request to create a new associate.</summary>
public record CreateAssociateRequest(
    string EmpId,
    string Name,
    string? Phone,
    string? Email,
    string Status,
    string? Grade,
    string? BenchStartDate,
    string? LwdDate,
    string? AllocationDate,
    decimal? ExperienceYears,
    string? Skills,
    string? PrimarySkill,
    string? SecondarySkill,
    string? Location,
    string? ReleasedCustomer,
    string? Opportunity,
    string? Stage,
    string? Comments,
    int? PracticeId,
    int? SubPracticeId,
    // Optional seeded training entry
    string? TrainingName,
    string? TrainingStatus,
    string? TrainingAssignedBy,
    string? TrainingStartDate,
    string? TrainingCompletionDate,
    string? TrainingDescription
);

/// <summary>Request to update an existing associate.</summary>
public record UpdateAssociateRequest(
    string Name,
    string? Phone,
    string? Email,
    string Status,
    string? Grade,
    string? BenchStartDate,
    string? LwdDate,
    string? AllocationDate,
    decimal? ExperienceYears,
    string? Skills,
    string? Location,
    string? ReleasedCustomer,
    string? Opportunity,
    string? Stage,
    string? Comments,
    int? PracticeId,
    int? SubPracticeId
);

/// <summary>Minimal row for table listing — avoids loading journeys on list view.</summary>
public record AssociateListItemDto(
    string EmpId,
    string Name,
    string Status,
    string? Grade,
    int BenchDays,
    string? BenchStartDate,
    string? Skills,
    string? Opportunity,
    string? Stage,
    int? PracticeId,
    string? PracticeName,
    int? SubPracticeId,
    string? SubPracticeName,
    string? AllocationDate
);

// ─────────────────────────────────────────────────────────────────────
// OPPORTUNITY DTOs
// ─────────────────────────────────────────────────────────────────────

public record OpportunityDto(
    Guid Id,
    string AssociateId,
    string Title,            // mapped from OpportunityName
    string? Date,            // ISO date string
    string? Stage,
    string? Outcome,
    string? Description,     // mapped from Notes
    string? Status,          // derived from Stage for frontend compat
    List<string> Badges,     // derived display tags
    DateTime CreatedAt,
    DateTime UpdatedAt
);

public record CreateOpportunityRequest(
    string AssociateId,
    string Title,
    string? Date,
    string? Stage,
    string? Outcome,
    string? Description
);

public record UpdateOpportunityRequest(
    string Title,
    string? Date,
    string? Stage,
    string? Outcome,
    string? Description
);

// ─────────────────────────────────────────────────────────────────────
// TRAINING DTOs
// ─────────────────────────────────────────────────────────────────────

public record TrainingDto(
    Guid Id,
    string AssociateId,
    string Title,            // mapped from TrainingTopic
    string? Date,            // mapped from StartDate
    string? CompletionDate,
    string? Status,
    string? AssignedBy,
    string? Description,     // mapped from Notes
    List<string> Badges,     // derived display tags
    DateTime CreatedAt,
    DateTime UpdatedAt
);

public record CreateTrainingRequest(
    string AssociateId,
    string Title,
    string? Date,
    string? CompletionDate,
    string? Status,
    string? AssignedBy,
    string? Description
);

public record UpdateTrainingRequest(
    string Title,
    string? Date,
    string? CompletionDate,
    string? Status,
    string? AssignedBy,
    string? Description
);

// ─────────────────────────────────────────────────────────────────────
// PRACTICE DTOs
// ─────────────────────────────────────────────────────────────────────

public record PracticeDto(int Id, string Name, bool IsActive);

public record SubPracticeDto(int Id, int PracticeId, string Name, bool IsActive);

// ─────────────────────────────────────────────────────────────────────
// BULK IMPORT
// ─────────────────────────────────────────────────────────────────────

public record BulkImportResultDto(
    int Created,
    int Updated,
    int Skipped,
    List<BulkImportErrorDto> Errors
);

public record BulkImportErrorDto(
    string EmpId,
    string Name,
    string Message
);

// ─────────────────────────────────────────────────────────────────────
// EXISTS CHECK
// ─────────────────────────────────────────────────────────────────────

public record ExistsDto(bool Exists);

// ─────────────────────────────────────────────────────────────────────
// DASHBOARD STATS
// ─────────────────────────────────────────────────────────────────────

public record DashboardStatsDto(
    int TotalAssociates,
    int Available,
    int Proposed,
    int Aging,          // bench days >= 30
    int DeployedThisQuarter
);

// ─────────────────────────────────────────────────────────────────────
// SKILL DTOs
// ─────────────────────────────────────────────────────────────────────

public record SkillDto(int Id, string SkillName, string? Description, bool IsActive);

// ─────────────────────────────────────────────────────────────────────
// REQUIREMENT DTOs
// ─────────────────────────────────────────────────────────────────────

public record RequirementDto(
    int Id,
    string RrNumber,
    string RoleTitle,
    string? Description,
    string? Location,
    decimal? ExperienceMin,
    decimal? ExperienceMax,
    int OpenPositions,
    string Priority,
    string? RequiredByDate,
    string Status,
    string? ClientName,
    string? CreatedBy,
    DateTime CreatedDate,
    List<RequirementSkillDto> RequiredSkills
);

public record RequirementSkillDto(
    int Id,
    int SkillId,
    string SkillName,
    decimal? MinimumExperienceYears,
    bool IsMandatory,
    double? Weight
);

public record CreateRequirementRequest(
    string RrNumber,
    string RoleTitle,
    string? Description,
    string? Location,
    decimal? ExperienceMin,
    decimal? ExperienceMax,
    int OpenPositions,
    string Priority,
    string? RequiredByDate,
    string? ClientName,
    string? CreatedBy,
    List<CreateRequirementSkillRequest> RequiredSkills
);

public record CreateRequirementSkillRequest(
    int SkillId,
    decimal? MinimumExperienceYears,
    bool IsMandatory,
    double? Weight
);

// ─────────────────────────────────────────────────────────────────────
// MATCHING DTOs
// ─────────────────────────────────────────────────────────────────────

public record MatchResultDto(
    int Rank,
    string EmployeeId,
    string FullName,
    string? Grade,
    string? Location,
    decimal? ExperienceYears,
    int BenchDays,
    string Status,
    double FinalScore,
    double SkillScore,
    double ExperienceScore,
    double ResumeScore,
    double AvailabilityScore,
    double BenchScore,
    List<string> MatchedSkills,
    List<string> MissingSkills,
    string MatchBand,     // "BEST", "GOOD", "WEAK"
    DateTime GeneratedAt
);

public record RunMatchRequest(bool Persist = true);
