@echo off
:: ============================================================
:: RMG Portal — Backend API Start Script
:: ============================================================
:: Starts the .NET 8 API on http://localhost:5062
:: Reads backend\RMG.Api\appsettings.Development.json
::
:: Prerequisites:
::   1. .NET 8 SDK installed
::   2. RMGPortalDB exists on GGKU5DELL1648\SQLEXPRESS
::   3. Run grant_db_access.sql in SSMS (first time only)
::   4. Built with: dotnet build backend\RMG.slnx
:: ============================================================

:: Get the directory this .bat file lives in (backend/)
cd /d "%~dp0\RMG.Api"

set ASPNETCORE_ENVIRONMENT=Development

echo.
echo  RMG Portal API
echo  ==================================================
echo  URL:    http://localhost:5062
echo  Swagger: http://localhost:5062/swagger
echo  Env:    Development (reads appsettings.Development.json)
echo  Sync:   ePAS=false, ECP=false
echo         (edit appsettings.Development.json to enable)
echo  ==================================================
echo.

dotnet bin\Debug\net8.0\RMG.Api.dll --urls http://localhost:5062
