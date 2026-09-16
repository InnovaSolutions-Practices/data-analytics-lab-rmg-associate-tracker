using Microsoft.EntityFrameworkCore;
using RMG.Domain.Entities;

namespace RMG.Infrastructure.Data;

/// <summary>
/// EF Core DbContext mapped to the EXACT RMGPortalDB schema.
/// </summary>
public sealed class RmgDbContext : DbContext
{
    public RmgDbContext(DbContextOptions<RmgDbContext> options) : base(options) { }

    // ── Core employee tables ─────────────────────────────────────────
    public DbSet<Employee>            Employees            => Set<Employee>();
    public DbSet<EmployeeBenchStatus> EmployeeBenchStatuses => Set<EmployeeBenchStatus>();
    public DbSet<EmployeeCompetency>  EmployeeCompetencies => Set<EmployeeCompetency>();
    public DbSet<EmployeeSkill>       EmployeeSkills       => Set<EmployeeSkill>();
    public DbSet<EmployeeProject>     EmployeeProjects     => Set<EmployeeProject>();
    public DbSet<EmployeeResume>      EmployeeResumes      => Set<EmployeeResume>();

    // ── Reference / lookup tables ────────────────────────────────────
    public DbSet<Skill>       Skills       => Set<Skill>();
    public DbSet<Competency>  Competencies => Set<Competency>();
    public DbSet<SubPractice> SubPractices => Set<SubPractice>();
    public DbSet<Client>      Clients      => Set<Client>();
    public DbSet<Project>     Projects     => Set<Project>();

    // ── Resource requirement + matching ─────────────────────────────
    public DbSet<Requirement>      Requirements      => Set<Requirement>();
    public DbSet<RequirementSkill> RequirementSkills => Set<RequirementSkill>();
    public DbSet<RequirementMatch> RequirementMatches => Set<RequirementMatch>();

    // ── Opportunity & Training ───────────────────────────────────────
    public DbSet<Opportunity> Opportunities => Set<Opportunity>();
    public DbSet<Training>    Trainings    => Set<Training>();

    protected override void OnModelCreating(ModelBuilder mb)
    {
        // ── Employee ─────────────────────────────────────────────────
        mb.Entity<Employee>(e =>
        {
            e.ToTable("Employee");
            e.HasKey(x => x.EmployeeId);
            e.Property(x => x.EmployeeNumber).IsRequired().HasMaxLength(50);
            e.Property(x => x.FirstName).HasMaxLength(100);
            e.Property(x => x.LastName).HasMaxLength(100);
            e.Property(x => x.Email).HasMaxLength(255);
            e.Property(x => x.Designation).HasMaxLength(200);
            e.Property(x => x.Grade).HasMaxLength(50);
            e.Property(x => x.ExperienceYears).HasColumnType("decimal(5,2)");
            e.Property(x => x.Location).HasMaxLength(200);
            e.Property(x => x.IsActive).HasDefaultValue(true);

            e.HasMany(x => x.BenchStatuses)
             .WithOne(x => x.Employee)
             .HasForeignKey(x => x.EmployeeId);

            e.HasMany(x => x.Competencies)
             .WithOne(x => x.Employee)
             .HasForeignKey(x => x.EmployeeId);

            e.HasMany(x => x.Skills)
             .WithOne(x => x.Employee)
             .HasForeignKey(x => x.EmployeeId);

            e.HasMany(x => x.Projects)
             .WithOne(x => x.Employee)
             .HasForeignKey(x => x.EmployeeId);

            e.HasMany(x => x.Opportunities)
             .WithOne(x => x.Employee)
             .HasForeignKey(x => x.EmployeeId);

            e.HasMany(x => x.Trainings)
             .WithOne(x => x.Employee)
             .HasForeignKey(x => x.EmployeeId);
        });

        // ── EmployeeBenchStatus ──────────────────────────────────────
        mb.Entity<EmployeeBenchStatus>(e =>
        {
            e.ToTable("EmployeeBenchStatus");
            e.HasKey(x => x.BenchStatusId);
            e.Property(x => x.Status).IsRequired().HasMaxLength(50);
            e.Property(x => x.Reason).HasMaxLength(500);
        });

        // ── EmployeeCompetency ───────────────────────────────────────
        mb.Entity<EmployeeCompetency>(e =>
        {
            e.ToTable("EmployeeCompetency");
            e.HasKey(x => x.EmployeeCompetencyId);
            e.Property(x => x.SubCompetency).HasMaxLength(200);
            e.Property(x => x.SourceSystem).HasMaxLength(100);

            e.HasOne(x => x.Competency)
             .WithMany()
             .HasForeignKey(x => x.CompetencyId);
        });

        // ── EmployeeSkill ────────────────────────────────────────────
        mb.Entity<EmployeeSkill>(e =>
        {
            e.ToTable("EmployeeSkill");
            e.HasKey(x => x.EmployeeSkillId);
            e.Property(x => x.ExperienceYears).HasColumnType("decimal(5,2)");
            e.Property(x => x.ProficiencyLevel).HasMaxLength(50);
            e.Property(x => x.SourceSystem).HasMaxLength(100);

            e.HasOne(x => x.Skill)
             .WithMany()
             .HasForeignKey(x => x.SkillId);
        });

        // ── EmployeeProject ──────────────────────────────────────────
        mb.Entity<EmployeeProject>(e =>
        {
            e.ToTable("EmployeeProject");
            e.HasKey(x => x.EmployeeProjectId);
            e.Property(x => x.ProjectRole).HasMaxLength(200);
            e.Property(x => x.ProjectDesignation).HasMaxLength(200);
            e.Property(x => x.WorkAllocation).HasColumnType("decimal(5,2)");
            e.Property(x => x.RRId).HasMaxLength(100);

            e.HasOne(x => x.Project)
             .WithMany()
             .HasForeignKey(x => x.ProjectId);
        });

        // ── EmployeeResume ───────────────────────────────────────────
        mb.Entity<EmployeeResume>(e =>
        {
            e.ToTable("EmployeeResume");
            e.HasKey(x => x.ResumeId);
        });

        // ── Skill ────────────────────────────────────────────────────
        mb.Entity<Skill>(e =>
        {
            e.ToTable("Skill");
            e.HasKey(x => x.SkillId);
            e.Property(x => x.SkillName).IsRequired().HasMaxLength(200);
            e.Property(x => x.Description).HasMaxLength(1000);
        });

        // ── Competency ───────────────────────────────────────────────
        mb.Entity<Competency>(e =>
        {
            e.ToTable("Competency");
            e.HasKey(x => x.CompetencyId);
            e.Property(x => x.Name).IsRequired().HasMaxLength(200);
        });

        // ── SubPractice ──────────────────────────────────────────────
        mb.Entity<SubPractice>(e =>
        {
            e.ToTable("SubPractice");
            e.HasKey(x => x.SubPracticeId);
            e.Property(x => x.Name).IsRequired().HasMaxLength(200);
            e.Property(x => x.IsActive).HasDefaultValue(true);

            e.HasOne(x => x.Competency)
             .WithMany()
             .HasForeignKey(x => x.CompetencyId);
        });

        // ── Client ───────────────────────────────────────────────────
        mb.Entity<Client>(e =>
        {
            e.ToTable("Client");
            e.HasKey(x => x.ClientId);
        });

        // ── Project ──────────────────────────────────────────────────
        mb.Entity<Project>(e =>
        {
            e.ToTable("Project");
            e.HasKey(x => x.ProjectId);

            e.HasOne(x => x.Client)
             .WithMany()
             .HasForeignKey(x => x.ClientId);
        });

        // ── Requirement ──────────────────────────────────────────────
        mb.Entity<Requirement>(e =>
        {
            e.ToTable("Requirement");
            e.HasKey(x => x.RequirementId);
            e.Property(x => x.RRNumber).IsRequired().HasMaxLength(100);
            e.Property(x => x.ExperienceMin).HasColumnType("decimal(5,2)");
            e.Property(x => x.ExperienceMax).HasColumnType("decimal(5,2)");

            e.HasOne(x => x.Client)
             .WithMany()
             .HasForeignKey(x => x.ClientId);

            e.HasMany(x => x.RequiredSkills)
             .WithOne(x => x.Requirement)
             .HasForeignKey(x => x.RequirementId);
        });

        // ── RequirementSkill ─────────────────────────────────────────
        mb.Entity<RequirementSkill>(e =>
        {
            e.ToTable("RequirementSkill");
            e.HasKey(x => x.RequirementSkillId);
            e.Property(x => x.MinimumExperienceYears).HasColumnType("decimal(5,2)");
            e.Property(x => x.Weight).HasColumnType("decimal(5,2)");

            e.HasOne(x => x.Skill)
             .WithMany()
             .HasForeignKey(x => x.SkillId);
        });

        // ── RequirementMatch ─────────────────────────────────────────
        mb.Entity<RequirementMatch>(e =>
        {
            e.ToTable("RequirementMatch");
            e.HasKey(x => x.MatchId);
            e.Property(x => x.FinalScore).HasColumnType("decimal(5,2)");
            e.Property(x => x.SkillScore).HasColumnType("decimal(5,2)");
            e.Property(x => x.ExperienceScore).HasColumnType("decimal(5,2)");
            e.Property(x => x.ResumeScore).HasColumnType("decimal(5,2)");
            e.Property(x => x.AvailabilityScore).HasColumnType("decimal(5,2)");
            e.Property(x => x.BenchScore).HasColumnType("decimal(5,2)");
        });

        // ── Opportunity ──────────────────────────────────────────────
        mb.Entity<Opportunity>(e =>
        {
            e.ToTable("Opportunity");
            e.HasKey(x => x.OpportunityId);
            e.Property(x => x.OpportunityName).IsRequired().HasMaxLength(200);
            e.Property(x => x.EmployeeNumber).IsRequired().HasMaxLength(50);
            e.Property(x => x.Stage).HasMaxLength(100);
            e.Property(x => x.Outcome).HasMaxLength(100);
            e.Property(x => x.Status).HasMaxLength(50);

            e.HasOne(x => x.Employee)
             .WithMany(x => x.Opportunities)
             .HasForeignKey(x => x.EmployeeId)
             .OnDelete(DeleteBehavior.Cascade);
        });

        // ── Training ─────────────────────────────────────────────────
        mb.Entity<Training>(e =>
        {
            e.ToTable("Training");
            e.HasKey(x => x.TrainingId);
            e.Property(x => x.TrainingTopic).IsRequired().HasMaxLength(200);
            e.Property(x => x.EmployeeNumber).IsRequired().HasMaxLength(50);
            e.Property(x => x.Status).HasMaxLength(50).HasDefaultValue("Not started");
            e.Property(x => x.AssignedBy).HasMaxLength(100);

            e.HasOne(x => x.Employee)
             .WithMany(x => x.Trainings)
             .HasForeignKey(x => x.EmployeeId)
             .OnDelete(DeleteBehavior.Cascade);
        });
    }
}
