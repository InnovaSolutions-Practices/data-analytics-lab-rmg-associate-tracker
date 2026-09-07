using Dapper;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;

namespace RMG.Api.Controllers;

/// <summary>
/// Read-only diagnostic and data endpoints against the EXISTING RMGPortalDB.
/// Uses Dapper only — NO EF Core migrations, NO schema changes.
/// </summary>
[ApiController]
[Route("api")]
public sealed class DiagnosticsController : ControllerBase
{
    private readonly IConfiguration _config;

    public DiagnosticsController(IConfiguration config)
    {
        _config = config;
    }

    // ─────────────────────────────────────────────────────────────────
    // GET /api/db/ping
    // Simple connection test — returns server + database names.
    // ─────────────────────────────────────────────────────────────────
    [HttpGet("db/ping")]
    public async Task<IActionResult> Ping()
    {
        var connStr = _config.GetConnectionString("RmgDatabase");
        await using var conn = new SqlConnection(connStr);

        try
        {
            await conn.OpenAsync();
            var row = await conn.QuerySingleAsync<dynamic>(
                "SELECT @@SERVERNAME AS [server], DB_NAME() AS [database], GETDATE() AS [server_time]");

            return Ok(new
            {
                status   = "connected",
                server   = (string)row.server,
                database = (string)row.database,
                server_time = ((DateTime)row.server_time).ToString("O")
            });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { status = "error", message = ex.Message });
        }
    }

    // ─────────────────────────────────────────────────────────────────
    // GET /api/db/tables
    // Lists all user tables in RMGPortalDB — shows the existing schema.
    // ─────────────────────────────────────────────────────────────────
    [HttpGet("db/tables")]
    public async Task<IActionResult> ListTables()
    {
        var connStr = _config.GetConnectionString("RmgDatabase");
        await using var conn = new SqlConnection(connStr);
        await conn.OpenAsync();

        var tables = await conn.QueryAsync<dynamic>(@"
            SELECT
                t.TABLE_SCHEMA   AS [schema],
                t.TABLE_NAME     AS [table_name],
                COUNT(c.COLUMN_NAME) AS [column_count]
            FROM INFORMATION_SCHEMA.TABLES  t
            JOIN INFORMATION_SCHEMA.COLUMNS c
                ON c.TABLE_NAME   = t.TABLE_NAME
               AND c.TABLE_SCHEMA = t.TABLE_SCHEMA
            WHERE t.TABLE_TYPE = 'BASE TABLE'
            GROUP BY t.TABLE_SCHEMA, t.TABLE_NAME
            ORDER BY t.TABLE_SCHEMA, t.TABLE_NAME");

        return Ok(tables);
    }

    // ─────────────────────────────────────────────────────────────────
    // GET /api/db/columns/{table}
    // Lists column names + types for a specific table.
    // ─────────────────────────────────────────────────────────────────
    [HttpGet("db/columns/{table}")]
    public async Task<IActionResult> ListColumns(string table)
    {
        var connStr = _config.GetConnectionString("RmgDatabase");
        await using var conn = new SqlConnection(connStr);
        await conn.OpenAsync();

        var columns = await conn.QueryAsync<dynamic>(@"
            SELECT
                COLUMN_NAME       AS [column_name],
                DATA_TYPE         AS [data_type],
                CHARACTER_MAXIMUM_LENGTH AS [max_length],
                IS_NULLABLE       AS [nullable],
                COLUMN_DEFAULT    AS [default_value]
            FROM INFORMATION_SCHEMA.COLUMNS
            WHERE TABLE_NAME = @table
            ORDER BY ORDINAL_POSITION",
            new { table });

        return Ok(columns);
    }

    // ─────────────────────────────────────────────────────────────────
    // GET /api/db/employees
    // Reads ALL columns from dbo.Employee (existing schema).
    // Uses SELECT * intentionally so we can discover actual columns.
    // ─────────────────────────────────────────────────────────────────
    [HttpGet("db/employees")]
    public async Task<IActionResult> GetEmployees()
    {
        var connStr = _config.GetConnectionString("RmgDatabase");
        await using var conn = new SqlConnection(connStr);

        try
        {
            await conn.OpenAsync();

            // First check which table exists
            var employeeTable = await conn.QueryFirstOrDefaultAsync<string>(@"
                SELECT TABLE_NAME
                FROM INFORMATION_SCHEMA.TABLES
                WHERE TABLE_TYPE = 'BASE TABLE'
                  AND TABLE_NAME IN ('Employee', 'Associates', 'associate', 'employees')
                ORDER BY CASE TABLE_NAME
                    WHEN 'Employee'    THEN 1
                    WHEN 'Associates'  THEN 2
                    WHEN 'associate'   THEN 3
                    WHEN 'employees'   THEN 4
                    ELSE 5
                END");

            if (employeeTable is null)
                return NotFound(new { error = "No known employee table found. Call GET /api/db/tables to see all tables." });

            var rows = await conn.QueryAsync<dynamic>($"SELECT TOP 50 * FROM [{employeeTable}]");
            return Ok(new { source_table = employeeTable, count = rows.Count(), employees = rows });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { status = "error", message = ex.Message });
        }
    }

    // ─────────────────────────────────────────────────────────────────
    // GET /api/db/query/{table}
    // Generic table reader — returns top 100 rows from any table.
    // DEVELOPMENT USE ONLY.
    // ─────────────────────────────────────────────────────────────────
    [HttpGet("db/query/{table}")]
    public async Task<IActionResult> QueryTable(string table, [FromQuery] int top = 50)
    {
        // Whitelist-validate table name to prevent SQL injection
        var connStr = _config.GetConnectionString("RmgDatabase");
        await using var conn = new SqlConnection(connStr);
        await conn.OpenAsync();

        var exists = await conn.QueryFirstOrDefaultAsync<string>(
            "SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_NAME = @table AND TABLE_TYPE = 'BASE TABLE'",
            new { table });

        if (exists is null)
            return NotFound(new { error = $"Table '{table}' does not exist in RMGPortalDB." });

        top = Math.Clamp(top, 1, 500);
        var rows = await conn.QueryAsync<dynamic>($"SELECT TOP {top} * FROM [{exists}]");
        return Ok(new { table = exists, count = rows.Count(), rows });
    }
}
