using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace RMG.Infrastructure.Data.Migrations
{
    /// <inheritdoc />
    public partial class InitialCreate : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "Practices",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    Name = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: false),
                    IsActive = table.Column<bool>(type: "bit", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Practices", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "Requirements",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    RrNumber = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    RoleTitle = table.Column<string>(type: "nvarchar(300)", maxLength: 300, nullable: false),
                    Description = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    Location = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    ExperienceMin = table.Column<decimal>(type: "decimal(5,2)", nullable: true),
                    ExperienceMax = table.Column<decimal>(type: "decimal(5,2)", nullable: true),
                    OpenPositions = table.Column<int>(type: "int", nullable: false),
                    Priority = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false, defaultValue: "Medium"),
                    RequiredByDate = table.Column<DateOnly>(type: "date", nullable: true),
                    Status = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false, defaultValue: "Open"),
                    ClientName = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: true),
                    CreatedBy = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    CreatedDate = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedDate = table.Column<DateTime>(type: "datetime2", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Requirements", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "Skills",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    SkillName = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: false),
                    Description = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    IsActive = table.Column<bool>(type: "bit", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Skills", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "SubPractices",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    PracticeId = table.Column<int>(type: "int", nullable: false),
                    Name = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: false),
                    IsActive = table.Column<bool>(type: "bit", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_SubPractices", x => x.Id);
                    table.ForeignKey(
                        name: "FK_SubPractices_Practices_PracticeId",
                        column: x => x.PracticeId,
                        principalTable: "Practices",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "RequirementMatches",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    RequirementId = table.Column<int>(type: "int", nullable: false),
                    EmployeeId = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    FinalScore = table.Column<double>(type: "float", nullable: false),
                    SkillScore = table.Column<double>(type: "float", nullable: false),
                    ExperienceScore = table.Column<double>(type: "float", nullable: false),
                    ResumeScore = table.Column<double>(type: "float", nullable: false),
                    AvailabilityScore = table.Column<double>(type: "float", nullable: false),
                    BenchScore = table.Column<double>(type: "float", nullable: false),
                    Rank = table.Column<int>(type: "int", nullable: false),
                    MatchedSkills = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    MissingSkills = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    GeneratedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_RequirementMatches", x => x.Id);
                    table.ForeignKey(
                        name: "FK_RequirementMatches_Requirements_RequirementId",
                        column: x => x.RequirementId,
                        principalTable: "Requirements",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "RequirementSkills",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    RequirementId = table.Column<int>(type: "int", nullable: false),
                    SkillId = table.Column<int>(type: "int", nullable: false),
                    MinimumExperienceYears = table.Column<decimal>(type: "decimal(5,2)", nullable: true),
                    IsMandatory = table.Column<bool>(type: "bit", nullable: false),
                    Weight = table.Column<double>(type: "float", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_RequirementSkills", x => x.Id);
                    table.ForeignKey(
                        name: "FK_RequirementSkills_Requirements_RequirementId",
                        column: x => x.RequirementId,
                        principalTable: "Requirements",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_RequirementSkills_Skills_SkillId",
                        column: x => x.SkillId,
                        principalTable: "Skills",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "Associates",
                columns: table => new
                {
                    EmployeeId = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    FullName = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: false),
                    ContactNumber = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: true),
                    Email = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: true),
                    Status = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false, defaultValue: "Available"),
                    Grade = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: true),
                    BenchStartDate = table.Column<DateOnly>(type: "date", nullable: true),
                    LwdDate = table.Column<DateOnly>(type: "date", nullable: true),
                    AllocationDate = table.Column<DateOnly>(type: "date", nullable: true),
                    ExperienceYears = table.Column<decimal>(type: "decimal(5,2)", nullable: true),
                    SkillsTechStack = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    Location = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: true),
                    ReleasedCustomer = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: true),
                    CurrentOpportunity = table.Column<string>(type: "nvarchar(300)", maxLength: 300, nullable: true),
                    OpportunityStage = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: true),
                    Training = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    Comments = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    PracticeId = table.Column<int>(type: "int", nullable: true),
                    SubPracticeId = table.Column<int>(type: "int", nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false, defaultValueSql: "GETUTCDATE()"),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false, defaultValueSql: "GETUTCDATE()")
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Associates", x => x.EmployeeId);
                    table.ForeignKey(
                        name: "FK_Associates_Practices_PracticeId",
                        column: x => x.PracticeId,
                        principalTable: "Practices",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.SetNull);
                    table.ForeignKey(
                        name: "FK_Associates_SubPractices_SubPracticeId",
                        column: x => x.SubPracticeId,
                        principalTable: "SubPractices",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.SetNull);
                });

            migrationBuilder.CreateTable(
                name: "Opportunities",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false, defaultValueSql: "NEWID()"),
                    AssociateId = table.Column<string>(type: "nvarchar(50)", nullable: false),
                    OpportunityName = table.Column<string>(type: "nvarchar(300)", maxLength: 300, nullable: false),
                    OpportunityDate = table.Column<DateOnly>(type: "date", nullable: true),
                    Stage = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: true),
                    Outcome = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: true),
                    Notes = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false, defaultValueSql: "GETUTCDATE()"),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false, defaultValueSql: "GETUTCDATE()")
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Opportunities", x => x.Id);
                    table.ForeignKey(
                        name: "FK_Opportunities_Associates_AssociateId",
                        column: x => x.AssociateId,
                        principalTable: "Associates",
                        principalColumn: "EmployeeId",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "Trainings",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false, defaultValueSql: "NEWID()"),
                    AssociateId = table.Column<string>(type: "nvarchar(50)", nullable: false),
                    TrainingTopic = table.Column<string>(type: "nvarchar(300)", maxLength: 300, nullable: false),
                    StartDate = table.Column<DateOnly>(type: "date", nullable: true),
                    CompletionDate = table.Column<DateOnly>(type: "date", nullable: true),
                    Status = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false, defaultValue: "Not started"),
                    AssignedBy = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: true),
                    Notes = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false, defaultValueSql: "GETUTCDATE()"),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false, defaultValueSql: "GETUTCDATE()")
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Trainings", x => x.Id);
                    table.ForeignKey(
                        name: "FK_Trainings_Associates_AssociateId",
                        column: x => x.AssociateId,
                        principalTable: "Associates",
                        principalColumn: "EmployeeId",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.InsertData(
                table: "Practices",
                columns: new[] { "Id", "IsActive", "Name" },
                values: new object[,]
                {
                    { 1, true, "Data and Analytics" },
                    { 2, true, "Cloud and Infrastructure" },
                    { 3, true, "Application Development" },
                    { 4, true, "Enterprise Integration" }
                });

            migrationBuilder.InsertData(
                table: "SubPractices",
                columns: new[] { "Id", "IsActive", "Name", "PracticeId" },
                values: new object[,]
                {
                    { 1, true, "Data Modernization", 1 },
                    { 2, true, "Data AI & ML", 1 },
                    { 3, true, "MDM & Data Governance", 1 },
                    { 4, true, "BI & Analytics", 1 },
                    { 5, true, "AWS", 2 },
                    { 6, true, "Azure", 2 },
                    { 7, true, "GCP", 2 },
                    { 8, true, ".NET Development", 3 },
                    { 9, true, "Java Development", 3 },
                    { 10, true, "React / Frontend", 3 },
                    { 11, true, "Informatica", 4 },
                    { 12, true, "MuleSoft", 4 },
                    { 13, true, "Kafka", 4 }
                });

            migrationBuilder.CreateIndex(
                name: "IX_Associates_Email",
                table: "Associates",
                column: "Email");

            migrationBuilder.CreateIndex(
                name: "IX_Associates_FullName",
                table: "Associates",
                column: "FullName");

            migrationBuilder.CreateIndex(
                name: "IX_Associates_PracticeId",
                table: "Associates",
                column: "PracticeId");

            migrationBuilder.CreateIndex(
                name: "IX_Associates_Status",
                table: "Associates",
                column: "Status");

            migrationBuilder.CreateIndex(
                name: "IX_Associates_SubPracticeId",
                table: "Associates",
                column: "SubPracticeId");

            migrationBuilder.CreateIndex(
                name: "IX_Opportunities_AssociateId",
                table: "Opportunities",
                column: "AssociateId");

            migrationBuilder.CreateIndex(
                name: "IX_RequirementMatches_FinalScore",
                table: "RequirementMatches",
                column: "FinalScore");

            migrationBuilder.CreateIndex(
                name: "IX_RequirementMatches_RequirementId_EmployeeId",
                table: "RequirementMatches",
                columns: new[] { "RequirementId", "EmployeeId" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_Requirements_RrNumber",
                table: "Requirements",
                column: "RrNumber",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_Requirements_Status",
                table: "Requirements",
                column: "Status");

            migrationBuilder.CreateIndex(
                name: "IX_RequirementSkills_RequirementId",
                table: "RequirementSkills",
                column: "RequirementId");

            migrationBuilder.CreateIndex(
                name: "IX_RequirementSkills_SkillId",
                table: "RequirementSkills",
                column: "SkillId");

            migrationBuilder.CreateIndex(
                name: "IX_Skills_SkillName",
                table: "Skills",
                column: "SkillName",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_SubPractices_PracticeId",
                table: "SubPractices",
                column: "PracticeId");

            migrationBuilder.CreateIndex(
                name: "IX_Trainings_AssociateId",
                table: "Trainings",
                column: "AssociateId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "Opportunities");

            migrationBuilder.DropTable(
                name: "RequirementMatches");

            migrationBuilder.DropTable(
                name: "RequirementSkills");

            migrationBuilder.DropTable(
                name: "Trainings");

            migrationBuilder.DropTable(
                name: "Requirements");

            migrationBuilder.DropTable(
                name: "Skills");

            migrationBuilder.DropTable(
                name: "Associates");

            migrationBuilder.DropTable(
                name: "SubPractices");

            migrationBuilder.DropTable(
                name: "Practices");
        }
    }
}
