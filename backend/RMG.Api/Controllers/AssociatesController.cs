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

}
