-- ============================================================
-- Run this script in SSMS connected to:
--   Server:   GGKU5DELL1648\SQLEXPRESS
--   Database: RMGPortalDB
--   Auth:     Windows Authentication (as sysadmin or db_owner)
--
-- Purpose:
--   1. Grant db_owner to 'ACS\srinivas.m' so API has full access
--   2. Create dbo.Opportunity table (linked to dbo.Employee)
--   3. Create dbo.Training table (linked to dbo.Employee)
-- ============================================================

USE RMGPortalDB;
GO

-- Step 1: Grant db_owner so the application user has DDL & DML permissions
IF EXISTS (SELECT name FROM sys.database_principals WHERE name = 'ACS\srinivas.m')
BEGIN
    ALTER ROLE db_owner ADD MEMBER [ACS\srinivas.m];
    PRINT 'Granted db_owner to ACS\srinivas.m on RMGPortalDB';
END
GO

-- Step 2: Create dbo.Opportunity table
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'Opportunity' AND schema_id = SCHEMA_ID('dbo'))
BEGIN
    CREATE TABLE dbo.Opportunity (
        OpportunityId UNIQUEIDENTIFIER NOT NULL DEFAULT NEWID() PRIMARY KEY,
        EmployeeId INT NOT NULL,
        EmployeeNumber NVARCHAR(50) NOT NULL,
        OpportunityName NVARCHAR(200) NOT NULL,
        OpportunityDate DATE NULL,
        Stage NVARCHAR(100) NULL,
        Outcome NVARCHAR(100) NULL,
        Notes NVARCHAR(MAX) NULL,
        Status NVARCHAR(50) NULL,
        CreatedAt DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
        UpdatedAt DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
        CONSTRAINT FK_Opportunity_Employee FOREIGN KEY (EmployeeId) REFERENCES dbo.Employee(EmployeeId) ON DELETE CASCADE
    );

    CREATE NONCLUSTERED INDEX IX_Opportunity_EmployeeNumber ON dbo.Opportunity(EmployeeNumber);
    CREATE NONCLUSTERED INDEX IX_Opportunity_EmployeeId ON dbo.Opportunity(EmployeeId);

    PRINT 'Created table dbo.Opportunity';
END
ELSE
BEGIN
    PRINT 'Table dbo.Opportunity already exists';
END
GO

-- Step 3: Create dbo.Training table
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'Training' AND schema_id = SCHEMA_ID('dbo'))
BEGIN
    CREATE TABLE dbo.Training (
        TrainingId UNIQUEIDENTIFIER NOT NULL DEFAULT NEWID() PRIMARY KEY,
        EmployeeId INT NOT NULL,
        EmployeeNumber NVARCHAR(50) NOT NULL,
        TrainingTopic NVARCHAR(200) NOT NULL,
        StartDate DATE NULL,
        CompletionDate DATE NULL,
        Status NVARCHAR(50) NULL DEFAULT 'Not started',
        AssignedBy NVARCHAR(100) NULL,
        Notes NVARCHAR(MAX) NULL,
        CreatedAt DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
        UpdatedAt DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
        CONSTRAINT FK_Training_Employee FOREIGN KEY (EmployeeId) REFERENCES dbo.Employee(EmployeeId) ON DELETE CASCADE
    );

    CREATE NONCLUSTERED INDEX IX_Training_EmployeeNumber ON dbo.Training(EmployeeNumber);
    CREATE NONCLUSTERED INDEX IX_Training_EmployeeId ON dbo.Training(EmployeeId);

    PRINT 'Created table dbo.Training';
END
ELSE
BEGIN
    PRINT 'Table dbo.Training already exists';
END
GO

PRINT '============================================================';
PRINT 'Done. Opportunity & Training tables are ready in RMGPortalDB.';
PRINT '============================================================';
