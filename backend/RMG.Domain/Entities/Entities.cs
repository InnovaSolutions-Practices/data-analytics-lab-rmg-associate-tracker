namespace RMG.Domain.Entities;

/// <summary>Maps to dbo.Employee</summary>
public class Employee
{
    public int       EmployeeId      { get; set; }
    public string    EmployeeNumber  { get; set; } = string.Empty;
    public string?   FirstName       { get; set; }
    public string?   LastName        { get; set; }
    public string?   Email           { get; set; }
    public string?   Designation     { get; set; }
    public string?   Grade           { get; set; }
    public decimal?  ExperienceYears { get; set; }
    public string?   Location        { get; set; }
    public DateOnly? JoiningDate     { get; set; }
    public DateOnly? EndDate         { get; set; }
    public bool      IsActive        { get; set; } = true;
    public DateTime  CreatedAt       { get; set; } = DateTime.UtcNow;
    public DateTime  UpdatedAt       { get; set; } = DateTime.UtcNow;

    // Navigation
    public ICollection<EmployeeBenchStatus> BenchStatuses { get; set; } = [];
    public ICollection<EmployeeCompetency>  Competencies  { get; set; } = [];
    public ICollection<EmployeeSkill>       Skills        { get; set; } = [];
    public ICollection<EmployeeProject>     Projects      { get; set; } = [];
    public ICollection<Opportunity>         Opportunities { get; set; } = [];
    public ICollection<Training>            Trainings     { get; set; } = [];

    // Computed helper
    public string FullName => $"{FirstName} {LastName}".Trim();
}

/// <summary>Maps to dbo.EmployeeBenchStatus</summary>
public class EmployeeBenchStatus
{
    public int       BenchStatusId          { get; set; }
    public int       EmployeeId             { get; set; }
    public string    Status                 { get; set; } = "BENCH";
    public DateOnly? BenchStartDate         { get; set; }
    public DateOnly? AvailableFrom          { get; set; }
    public DateOnly? ExpectedDeploymentDate { get; set; }
    public DateOnly? ReleaseDate            { get; set; }
    public bool      IsCurrentlyAvailable   { get; set; } = true;
    public string?   Reason                 { get; set; }
    public DateTime  UpdatedAt              { get; set; } = DateTime.UtcNow;

    public Employee? Employee { get; set; }
}

/// <summary>Maps to dbo.EmployeeCompetency</summary>
public class EmployeeCompetency
{
    public int      EmployeeCompetencyId { get; set; }
    public int      EmployeeId           { get; set; }
    public int      CompetencyId         { get; set; }
    public string?  SubCompetency        { get; set; }
    public string?  SourceSystem         { get; set; }
    public DateTime CreatedAt            { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt            { get; set; } = DateTime.UtcNow;

    public Employee?   Employee   { get; set; }
    public Competency? Competency { get; set; }
}

/// <summary>Maps to dbo.EmployeeSkill</summary>
public class EmployeeSkill
{
    public int       EmployeeSkillId  { get; set; }
    public int       EmployeeId       { get; set; }
    public int       SkillId          { get; set; }
    public decimal?  ExperienceYears  { get; set; }
    public string?   ProficiencyLevel { get; set; }
    public bool      IsPrimary        { get; set; }
    public DateOnly? LastUsedDate     { get; set; }
    public string?   SourceSystem     { get; set; }
    public DateTime  CreatedAt        { get; set; } = DateTime.UtcNow;
    public DateTime  UpdatedAt        { get; set; } = DateTime.UtcNow;

    public Employee? Employee { get; set; }
    public Skill?    Skill    { get; set; }
}

/// <summary>Maps to dbo.EmployeeProject</summary>
public class EmployeeProject
{
    public int       EmployeeProjectId     { get; set; }
    public int       EmployeeId            { get; set; }
    public int       ProjectId             { get; set; }
    public int?      SkillId               { get; set; }
    public string?   ProjectRole           { get; set; }
    public string?   ProjectDesignation    { get; set; }
    public DateOnly? StartDate             { get; set; }
    public DateOnly? EndDate               { get; set; }
    public DateOnly? ReleaseDate           { get; set; }
    public bool      IsBillable            { get; set; }
    public decimal?  WorkAllocation        { get; set; }
    public bool      IsVisibleInTalentPool { get; set; }
    public bool      IsActive              { get; set; } = true;
    public string?   RRId                  { get; set; }
    public string?   JobRoleId             { get; set; }
    public string?   JobGradeId            { get; set; }
    public string?   JobLevelId            { get; set; }

    public Employee? Employee { get; set; }
    public Project?  Project  { get; set; }
}

/// <summary>Maps to dbo.EmployeeResume</summary>
public class EmployeeResume
{
    public int      ResumeId    { get; set; }
    public int      EmployeeId  { get; set; }
    public string?  FileName    { get; set; }
    public string?  FilePath    { get; set; }
    public string?  ResumeText  { get; set; }
    public int?     Version     { get; set; }
    public bool?    IsCurrent   { get; set; }
    public DateTime UploadedAt  { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt   { get; set; } = DateTime.UtcNow;

    public Employee? Employee { get; set; }
}

/// <summary>Maps to dbo.Skill</summary>
public class Skill
{
    public int      SkillId     { get; set; }
    public string   SkillName   { get; set; } = string.Empty;
    public string?  Description { get; set; }
    public bool     IsActive    { get; set; } = true;
    public DateTime CreatedAt   { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt   { get; set; } = DateTime.UtcNow;
}

/// <summary>Maps to dbo.Competency</summary>
public class Competency
{
    public int    CompetencyId { get; set; }
    public string Name         { get; set; } = string.Empty;
    public bool   IsActive     { get; set; } = true;
}

/// <summary>Maps to dbo.SubPractice</summary>
public class SubPractice
{
    public int         SubPracticeId { get; set; }
    public int         CompetencyId  { get; set; }
    public string      Name          { get; set; } = string.Empty;
    public bool        IsActive      { get; set; } = true;

    public Competency? Competency    { get; set; }
}

/// <summary>Maps to dbo.Client</summary>
public class Client
{
    public int      ClientId       { get; set; }
    public string?  SourceClientId { get; set; }
    public string?  ClientName     { get; set; }
    public string?  Industry       { get; set; }
    public string?  Country        { get; set; }
    public bool     IsActive       { get; set; } = true;
    public DateTime CreatedAt      { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt      { get; set; } = DateTime.UtcNow;
}

/// <summary>Maps to dbo.Project</summary>
public class Project
{
    public int       ProjectId                 { get; set; }
    public string?   SourceProjectId           { get; set; }
    public string?   ProjectCode               { get; set; }
    public string?   ProjectName               { get; set; }
    public int?      ClientId                  { get; set; }
    public DateOnly? StartDate                 { get; set; }
    public DateOnly? EndDate                   { get; set; }
    public int?      DeliveryManagerEmployeeId { get; set; }
    public string?   ProjectTypeId             { get; set; }
    public string?   VerticalId                { get; set; }
    public string?   SubVerticalId             { get; set; }
    public bool      IsInternal                { get; set; }
    public bool      IsActive                  { get; set; } = true;
    public DateTime  CreatedAt                 { get; set; } = DateTime.UtcNow;
    public DateTime  UpdatedAt                 { get; set; } = DateTime.UtcNow;

    public Client? Client { get; set; }
}

/// <summary>Maps to dbo.Requirement</summary>
public class Requirement
{
    public int       RequirementId  { get; set; }
    public string    RRNumber       { get; set; } = string.Empty;
    public int?      ClientId       { get; set; }
    public string?   RoleTitle      { get; set; }
    public string?   Description    { get; set; }
    public string?   Location       { get; set; }
    public decimal?  ExperienceMin  { get; set; }
    public decimal?  ExperienceMax  { get; set; }
    public int?      OpenPositions  { get; set; }
    public string?   Priority       { get; set; }
    public DateOnly? RequiredByDate { get; set; }
    public string?   Status         { get; set; } = "OPEN";
    public DateTime  CreatedDate    { get; set; } = DateTime.UtcNow;
    public string?   CreatedBy      { get; set; }
    public DateTime? UpdatedDate    { get; set; }
    public string?   UpdatedBy      { get; set; }

    public Client? Client { get; set; }
    public ICollection<RequirementSkill> RequiredSkills { get; set; } = [];
}

/// <summary>Maps to dbo.RequirementSkill</summary>
public class RequirementSkill
{
    public int      RequirementSkillId     { get; set; }
    public int      RequirementId          { get; set; }
    public int      SkillId                { get; set; }
    public decimal? MinimumExperienceYears { get; set; }
    public bool     IsMandatory            { get; set; }
    public decimal? Weight                 { get; set; }

    public Requirement? Requirement { get; set; }
    public Skill?       Skill       { get; set; }
}

/// <summary>Maps to dbo.RequirementMatch</summary>
public class RequirementMatch
{
    public int      MatchId           { get; set; }
    public int      RequirementId     { get; set; }
    public int      EmployeeId        { get; set; }
    public decimal  FinalScore        { get; set; }
    public decimal  SkillScore        { get; set; }
    public decimal  ExperienceScore   { get; set; }
    public decimal  ResumeScore       { get; set; }
    public decimal  AvailabilityScore { get; set; }
    public decimal  BenchScore        { get; set; }
    public int      Rank              { get; set; }
    public string?  MatchedSkills     { get; set; }
    public string?  MissingSkills     { get; set; }
    public DateTime GeneratedAt       { get; set; } = DateTime.UtcNow;
}

/// <summary>Maps to dbo.Opportunity</summary>
public class Opportunity
{
    public Guid      OpportunityId   { get; set; } = Guid.NewGuid();
    public int       EmployeeId      { get; set; }
    public string    EmployeeNumber  { get; set; } = string.Empty;
    public string    OpportunityName { get; set; } = string.Empty;
    public DateOnly? OpportunityDate { get; set; }
    public string?   Stage           { get; set; }
    public string?   Outcome         { get; set; }
    public string?   Notes           { get; set; }
    public string?   Status          { get; set; }
    public DateTime  CreatedAt       { get; set; } = DateTime.UtcNow;
    public DateTime  UpdatedAt       { get; set; } = DateTime.UtcNow;

    public Employee? Employee { get; set; }
}

/// <summary>Maps to dbo.Training</summary>
public class Training
{
    public Guid      TrainingId      { get; set; } = Guid.NewGuid();
    public int       EmployeeId      { get; set; }
    public string    EmployeeNumber  { get; set; } = string.Empty;
    public string    TrainingTopic   { get; set; } = string.Empty;
    public DateOnly? StartDate       { get; set; }
    public DateOnly? CompletionDate  { get; set; }
    public string    Status          { get; set; } = "Not started";
    public string?   AssignedBy      { get; set; }
    public string?   Notes           { get; set; }
    public DateTime  CreatedAt       { get; set; } = DateTime.UtcNow;
    public DateTime  UpdatedAt       { get; set; } = DateTime.UtcNow;

    public Employee? Employee { get; set; }
}
