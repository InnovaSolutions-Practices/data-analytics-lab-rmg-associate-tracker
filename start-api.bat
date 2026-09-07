@echo off
:: ============================================================
:: RMG Portal — Backend API Start Script (Root)
:: ============================================================
:: Starts the .NET 8 API on http://localhost:5062
:: ============================================================

cd /d "%~dp0backend\RMG.Api"

set ASPNETCORE_ENVIRONMENT=Development

echo.
echo  RMG Portal API
echo  ==================================================
echo  URL:     http://localhost:5062
echo  Swagger: http://localhost:5062/swagger
echo  Env:     Development
echo  ==================================================
echo.

dotnet bin\Debug\net8.0\RMG.Api.dll --urls http://localhost:5062
