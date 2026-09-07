IF NOT EXISTS (SELECT name FROM sys.databases WHERE name = 'RMGPortalDB')
BEGIN
    CREATE DATABASE RMGPortalDB;
    PRINT 'Created RMGPortalDB';
END
ELSE
BEGIN
    PRINT 'RMGPortalDB already exists';
END
