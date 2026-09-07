using Microsoft.AspNetCore.Mvc;
using RMG.Application.DTOs;
using RMG.Application.Interfaces;

namespace RMG.Api.Controllers;

[ApiController]
[Route("api/associates")]
public sealed class AssociatesController : ControllerBase
{
    private readonly IAssociateService _associates;
    public AssociatesController(IAssociateService associates) => _associates = associates;

    // GET /api/associates
    [HttpGet]
    [ProducesResponseType(typeof(List<AssociateListItemDto>), 200)]
    public async Task<IActionResult> GetAll(CancellationToken ct)
    {
        var result = await _associates.GetAllAsync(ct);
        return Ok(result);
    }

    // GET /api/associates/export  (called by DownloadAssociatesDialog)
    [HttpGet("export")]
    [ProducesResponseType(typeof(List<AssociateListItemDto>), 200)]
    public async Task<IActionResult> GetForExport(CancellationToken ct)
    {
        var result = await _associates.GetForExportAsync(ct);
        return Ok(result);
    }

    // GET /api/associates/:empId
    [HttpGet("{empId}")]
    [ProducesResponseType(typeof(AssociateDto), 200)]
    [ProducesResponseType(404)]
    public async Task<IActionResult> GetByEmpId(string empId, CancellationToken ct)
    {
        var result = await _associates.GetByEmpIdAsync(empId, ct);
        return result is null ? NotFound() : Ok(result);
    }

    // GET /api/associates/:empId/exists
    [HttpGet("{empId}/exists")]
    [ProducesResponseType(typeof(ExistsDto), 200)]
    public async Task<IActionResult> Exists(string empId, CancellationToken ct)
    {
        var exists = await _associates.ExistsAsync(empId, ct);
        return Ok(new ExistsDto(exists));
    }

    // POST /api/associates
    [HttpPost]
    [ProducesResponseType(typeof(object), 201)]
    [ProducesResponseType(400)]
    public async Task<IActionResult> Create([FromBody] CreateAssociateRequest request, CancellationToken ct)
    {
        if (await _associates.ExistsAsync(request.EmpId, ct))
            return BadRequest(new { error = "Employee ID already exists." });

        var empId = await _associates.CreateAsync(request, ct);
        return CreatedAtAction(nameof(GetByEmpId), new { empId }, new { emp_id = empId });
    }

    // PUT /api/associates/:empId
    [HttpPut("{empId}")]
    [ProducesResponseType(204)]
    [ProducesResponseType(404)]
    public async Task<IActionResult> Update(
        string empId,
        [FromBody] UpdateAssociateRequest request,
        CancellationToken ct)
    {
        try
        {
            await _associates.UpdateAsync(empId, request, ct);
            return NoContent();
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { error = ex.Message });
        }
    }

    // POST /api/associates/bulk
    [HttpPost("bulk")]
    [ProducesResponseType(typeof(BulkImportResultDto), 200)]
    public async Task<IActionResult> BulkUpsert(
        [FromBody] List<CreateAssociateRequest> rows,
        CancellationToken ct)
    {
        if (rows is null || rows.Count == 0)
            return BadRequest(new { error = "No rows provided." });

        var result = await _associates.BulkUpsertAsync(rows, ct);
        return Ok(result);
    }
}
