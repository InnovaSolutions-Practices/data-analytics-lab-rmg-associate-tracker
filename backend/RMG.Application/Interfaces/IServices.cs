using RMG.Application.DTOs;

namespace RMG.Application.Interfaces;

public interface IAssociateService
{
    Task<List<AssociateListItemDto>> GetAllAsync(CancellationToken ct = default);
    Task<AssociateDto?> GetByEmpIdAsync(string empId, CancellationToken ct = default);
    Task<bool> ExistsAsync(string empId, CancellationToken ct = default);
    Task<string> CreateAsync(CreateAssociateRequest request, CancellationToken ct = default);
    Task UpdateAsync(string empId, UpdateAssociateRequest request, CancellationToken ct = default);
    Task<BulkImportResultDto> BulkUpsertAsync(List<CreateAssociateRequest> rows, CancellationToken ct = default);
    Task<List<AssociateListItemDto>> GetForExportAsync(CancellationToken ct = default);
}

public interface IPracticeService
{
    Task<List<PracticeDto>> GetAllAsync(CancellationToken ct = default);
    Task<List<SubPracticeDto>> GetSubPracticesAsync(int practiceId, CancellationToken ct = default);
}

public interface IOpportunityService
{
    Task<OpportunityDto> CreateAsync(CreateOpportunityRequest request, CancellationToken ct = default);
    Task<OpportunityDto?> UpdateAsync(Guid id, UpdateOpportunityRequest request, CancellationToken ct = default);
}

public interface ITrainingService
{
    Task<TrainingDto> CreateAsync(CreateTrainingRequest request, CancellationToken ct = default);
    Task<TrainingDto?> UpdateAsync(Guid id, UpdateTrainingRequest request, CancellationToken ct = default);
}

public interface ISkillService
{
    Task<List<SkillDto>> GetAllAsync(CancellationToken ct = default);
}

public interface IRequirementService
{
    Task<List<RequirementDto>> GetAllAsync(CancellationToken ct = default);
    Task<RequirementDto?> GetByIdAsync(int id, CancellationToken ct = default);
    Task<RequirementDto> CreateAsync(CreateRequirementRequest request, CancellationToken ct = default);
}

public interface IMatchingEngine
{
    Task<List<MatchResultDto>> RunAsync(int requirementId, bool persist = true, CancellationToken ct = default);
}
