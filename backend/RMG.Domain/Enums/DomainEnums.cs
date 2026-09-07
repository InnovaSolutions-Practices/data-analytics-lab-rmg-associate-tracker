namespace RMG.Domain.Enums;

/// <summary>
/// Associate bench/deployment status values.
/// These must match the ALLOWED_STATUSES on the frontend.
/// </summary>
public enum AssociateStatus
{
    Available,
    Proposed,
    Inactive,
    RifInitiated,
    Rif
}

/// <summary>
/// Training record status values.
/// </summary>
public enum TrainingStatus
{
    NotStarted,
    InProgress,
    Completed,
    OnHold
}

/// <summary>
/// Opportunity journey outcome values.
/// </summary>
public enum OpportunityOutcome
{
    CustomerEvaluation,
    Selected,
    Rejected
}

/// <summary>
/// Requirement priority levels.
/// </summary>
public enum RequirementPriority
{
    Low,
    Medium,
    High,
    Critical
}

/// <summary>
/// Requirement status lifecycle.
/// </summary>
public enum RequirementStatus
{
    Open,
    InProgress,
    Fulfilled,
    Cancelled,
    OnHold
}
