-- ============================================================
-- Run this script in SSMS connected to:
--   Server:   GGKU5DELL1648\SQLEXPRESS
--   Database: master (connect to master first)
--   Auth:     Windows Authentication (as sysadmin)
--
-- Purpose: Grant 'ACS\srinivas.m' access to RMGPortalDB
--          so the .NET API (running as this user) can connect.
-- ============================================================

USE master;
GO

-- Step 1: Create a server login for ACS\srinivas.m if it doesn't exist
IF NOT EXISTS (
    SELECT name FROM sys.server_principals
    WHERE name = 'ACS\srinivas.m'
)
BEGIN
    CREATE LOGIN [ACS\srinivas.m] FROM WINDOWS;
    PRINT 'Created server login for ACS\srinivas.m';
END
ELSE
BEGIN
    PRINT 'Login ACS\srinivas.m already exists';
END
GO

-- Step 2: Map the login to RMGPortalDB as db_owner
USE RMGPortalDB;
GO

IF NOT EXISTS (
    SELECT name FROM sys.database_principals
    WHERE name = 'ACS\srinivas.m'
)
BEGIN
    CREATE USER [ACS\srinivas.m] FOR LOGIN [ACS\srinivas.m];
    PRINT 'Created database user for ACS\srinivas.m in RMGPortalDB';
END
ELSE
BEGIN
    PRINT 'Database user ACS\srinivas.m already exists';
END
GO

-- Step 3: Grant db_owner role (full access for development)
ALTER ROLE db_owner ADD MEMBER [ACS\srinivas.m];
PRINT 'Granted db_owner to ACS\srinivas.m on RMGPortalDB';
GO

-- Step 4: Verify
SELECT 
    dp.name         AS [login],
    dp.type_desc    AS [type],
    rp.name         AS [role]
FROM sys.database_role_members drm
JOIN sys.database_principals dp ON drm.member_principal_id = dp.principal_id
JOIN sys.database_principals rp ON drm.role_principal_id   = rp.principal_id
WHERE dp.name = 'ACS\srinivas.m';
GO

PRINT '================================================';
PRINT 'Done. The .NET API can now connect to RMGPortalDB.';
PRINT 'Restart the API (dotnet run) after running this.';
PRINT '================================================';
