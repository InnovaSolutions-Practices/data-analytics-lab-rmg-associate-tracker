USE RMGPortalDB;
GO

-- 1. Ensure Competency table has exactly the 6 active practices
UPDATE dbo.Competency
SET IsActive = CASE 
    WHEN CompetencyId IN (4, 5, 6, 7, 8, 9) THEN 1 
    ELSE 0 
END;

-- Ensure exact casing and names for the 6 practices
UPDATE dbo.Competency SET Name = 'Digital Product Engineering' WHERE CompetencyId = 4;
UPDATE dbo.Competency SET Name = 'Digital Assurance' WHERE CompetencyId = 5;
UPDATE dbo.Competency SET Name = 'Cloud & Infrastructure' WHERE CompetencyId = 6;
UPDATE dbo.Competency SET Name = 'Data and Analytics' WHERE CompetencyId = 7;
UPDATE dbo.Competency SET Name = 'Enterprise Applications' WHERE CompetencyId = 8;
UPDATE dbo.Competency SET Name = 'Digital Business Consulting' WHERE CompetencyId = 9;

-- 2. Ensure dbo.SubPractice table exists
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'SubPractice')
BEGIN
    CREATE TABLE dbo.SubPractice (
        SubPracticeId INT IDENTITY(1,1) PRIMARY KEY,
        CompetencyId INT NOT NULL,
        Name NVARCHAR(200) NOT NULL,
        IsActive BIT NOT NULL DEFAULT 1,
        CONSTRAINT FK_SubPractice_Competency FOREIGN KEY (CompetencyId) REFERENCES dbo.Competency(CompetencyId)
    );
END
GO

-- 3. Clear existing canonical SubPractice table rows to re-seed rigidly
TRUNCATE TABLE dbo.SubPractice;

-- 4. Seed exact canonical SubPractices
-- Digital Product Engineering (CompetencyId = 4)
INSERT INTO dbo.SubPractice (CompetencyId, Name, IsActive) VALUES (4, 'Experience Engineering (UX/CX)', 1);
INSERT INTO dbo.SubPractice (CompetencyId, Name, IsActive) VALUES (4, 'DevOps & Release Engineering', 1);
INSERT INTO dbo.SubPractice (CompetencyId, Name, IsActive) VALUES (4, 'Legacy', 1);
INSERT INTO dbo.SubPractice (CompetencyId, Name, IsActive) VALUES (4, 'App Development', 1);
INSERT INTO dbo.SubPractice (CompetencyId, Name, IsActive) VALUES (4, 'Applied AI Engineering', 1);
INSERT INTO dbo.SubPractice (CompetencyId, Name, IsActive) VALUES (4, 'Content Management', 1);
INSERT INTO dbo.SubPractice (CompetencyId, Name, IsActive) VALUES (4, 'Project Management', 1);

-- Digital Assurance (CompetencyId = 5)
INSERT INTO dbo.SubPractice (CompetencyId, Name, IsActive) VALUES (5, 'Functional Testing', 1);
INSERT INTO dbo.SubPractice (CompetencyId, Name, IsActive) VALUES (5, 'Automation Testing', 1);
INSERT INTO dbo.SubPractice (CompetencyId, Name, IsActive) VALUES (5, 'Performance Testing', 1);
INSERT INTO dbo.SubPractice (CompetencyId, Name, IsActive) VALUES (5, 'Security Testing', 1);
INSERT INTO dbo.SubPractice (CompetencyId, Name, IsActive) VALUES (5, 'AI Powered Test Automation', 1);

-- Cloud & Infrastructure (CompetencyId = 6)
INSERT INTO dbo.SubPractice (CompetencyId, Name, IsActive) VALUES (6, 'Cloud Engineering (App + Platform Eng.)', 1);
INSERT INTO dbo.SubPractice (CompetencyId, Name, IsActive) VALUES (6, 'Cloud Infrastructure Services', 1);
INSERT INTO dbo.SubPractice (CompetencyId, Name, IsActive) VALUES (6, 'Cloud Migration & Modernization', 1);
INSERT INTO dbo.SubPractice (CompetencyId, Name, IsActive) VALUES (6, 'Cloud Data & AI', 1);
INSERT INTO dbo.SubPractice (CompetencyId, Name, IsActive) VALUES (6, 'Cloud Integration & Event Streaming', 1);
INSERT INTO dbo.SubPractice (CompetencyId, Name, IsActive) VALUES (6, 'Cloud DevOps & SRE', 1);
INSERT INTO dbo.SubPractice (CompetencyId, Name, IsActive) VALUES (6, 'Cloud Security & Governance', 1);
INSERT INTO dbo.SubPractice (CompetencyId, Name, IsActive) VALUES (6, 'Cloud FinOps', 1);
INSERT INTO dbo.SubPractice (CompetencyId, Name, IsActive) VALUES (6, 'Cybersecurity', 1);
INSERT INTO dbo.SubPractice (CompetencyId, Name, IsActive) VALUES (6, 'Helpdesk & Digital Workplace Services', 1);

-- Data and Analytics (CompetencyId = 7)
INSERT INTO dbo.SubPractice (CompetencyId, Name, IsActive) VALUES (7, 'Data Modernization', 1);
INSERT INTO dbo.SubPractice (CompetencyId, Name, IsActive) VALUES (7, 'Data Engineering', 1);
INSERT INTO dbo.SubPractice (CompetencyId, Name, IsActive) VALUES (7, 'Data Visualization & Reporting', 1);
INSERT INTO dbo.SubPractice (CompetencyId, Name, IsActive) VALUES (7, 'Data Science', 1);
INSERT INTO dbo.SubPractice (CompetencyId, Name, IsActive) VALUES (7, 'DataOps', 1);

-- Enterprise Applications (CompetencyId = 8)
INSERT INTO dbo.SubPractice (CompetencyId, Name, IsActive) VALUES (8, 'Sales Force', 1);
INSERT INTO dbo.SubPractice (CompetencyId, Name, IsActive) VALUES (8, 'Microsoft D356', 1);
INSERT INTO dbo.SubPractice (CompetencyId, Name, IsActive) VALUES (8, 'Service Now', 1);
INSERT INTO dbo.SubPractice (CompetencyId, Name, IsActive) VALUES (8, 'Pega', 1);

-- Digital Business Consulting (CompetencyId = 9)
INSERT INTO dbo.SubPractice (CompetencyId, Name, IsActive) VALUES (9, 'Business Analyst', 1);
INSERT INTO dbo.SubPractice (CompetencyId, Name, IsActive) VALUES (9, 'Industry Experts (SME''s)', 1);
INSERT INTO dbo.SubPractice (CompetencyId, Name, IsActive) VALUES (9, 'Buisness Process Operations', 1);

-- 5. Migrate any existing non-active EmployeeCompetency records to canonical practices
UPDATE dbo.EmployeeCompetency
SET CompetencyId = 4, SubCompetency = COALESCE(SubCompetency, 'App Development')
WHERE CompetencyId = 1; -- Application Development -> Digital Product Engineering

UPDATE dbo.EmployeeCompetency
SET CompetencyId = 7, SubCompetency = 'Data Engineering'
WHERE CompetencyId = 2; -- Data Engineering -> Data and Analytics

UPDATE dbo.EmployeeCompetency
SET CompetencyId = 6, SubCompetency = 'Cloud DevOps & SRE'
WHERE CompetencyId = 3; -- Cloud & DevOps -> Cloud & Infrastructure

UPDATE dbo.EmployeeCompetency
SET CompetencyId = 6, SubCompetency = 'Cloud Infrastructure Services'
WHERE CompetencyId = 11; -- Infrastructure & Managed Services -> Cloud & Infrastructure

UPDATE dbo.EmployeeCompetency
SET CompetencyId = 4, SubCompetency = 'Project Management'
WHERE CompetencyId = 12; -- PMO Services -> Digital Product Engineering

-- 6. Normalize common aliases in existing EmployeeCompetency
UPDATE dbo.EmployeeCompetency
SET SubCompetency = 'Content Management'
WHERE SubCompetency = 'Enterprise Content Management';

UPDATE dbo.EmployeeCompetency
SET SubCompetency = 'Microsoft D356'
WHERE SubCompetency = 'Microsoft D365';

UPDATE dbo.EmployeeCompetency
SET SubCompetency = 'Buisness Process Operations'
WHERE SubCompetency = 'Business Process Operations';

-- Ensure John Doe (299999) has a valid subpractice in Digital Product Engineering
UPDATE ec
SET ec.CompetencyId = 4, ec.SubCompetency = 'App Development'
FROM dbo.EmployeeCompetency ec
JOIN dbo.Employee e ON ec.EmployeeId = e.EmployeeId
WHERE e.EmployeeNumber = '299999';

GO
