const OUTCOME_TO_STATUS = {
  Pending: "customer_evaluation",
  Cleared: "selected",
  "Not cleared": "rejected",
  Withdrawn: "rejected",
};

const STATUS_TO_OUTCOME = {
  customer_evaluation: "Pending",
  selected: "Cleared",
  rejected: "Not cleared",
};

const TRAINING_STATUS_TO_UI = {
  "Not started": "not_started",
  "In progress": "in_progress",
  Completed: "completed",
};

const TRAINING_STATUS_TO_DB = {
  not_started: "Not started",
  in_progress: "In progress",
  completed: "Completed",
};

export function calcBenchDays(benchStartDate) {
  if (!benchStartDate) return 0;

  const start = new Date(benchStartDate);
  const today = new Date();

  today.setHours(0, 0, 0, 0);
  start.setHours(0, 0, 0, 0);

  return Math.max(
    0,
    Math.floor(
      (today - start) /
        (1000 * 60 * 60 * 24)
    )
  );
}

export function mapAssociateFromDb(
  row,
  opportunities = [],
  trainings = [],
) {
  return {
    id: row.employee_id,
    empId: row.employee_id,
    name: row.full_name,
    phone: row.contact_number ?? "",
    email: row.email ?? "",
    status: row.status,
    benchStartDate:
      row.bench_start_date ?? "",
    benchDays: calcBenchDays(
      row.bench_start_date,
    ),
    experience:
      row.experience_years ?? 0,
    skills: row.skills_tech_stack ?? "",
    opportunity:
      row.current_opportunity || "-",
    stage: row.opportunity_stage || "-",
    training: row.training ?? "",
    comments: row.comments ?? "",
    opportunities:
      opportunities.map(
        mapOpportunityFromDb,
      ),
    trainings:
      trainings.map(mapTrainingFromDb),
  };
}

export function mapAssociateToDb(form) {
  const skills = Array.isArray(form.skills)
    ? form.skills.join(", ")
    : form.skills;

  const trainingParts = [
    form.trainingDetails ||
      form.training,
    form.trainingDuration,
  ].filter(Boolean);

  const commentParts = [
    form.comments,
    form.grade
      ? `Grade: ${form.grade}`
      : "",
    form.location
      ? `Location: ${form.location}`
      : "",
    form.releasedCustomer
      ? `Released Customer: ${form.releasedCustomer}`
      : "",
  ].filter(Boolean);

  return {
    employee_id: form.empId,
    full_name: form.name,
    contact_number:
      form.phone || null,
    email: form.email || null,
    status: form.status,
    bench_start_date:
      form.benchStartDate || null,

    experience_years:
      form.experience !== "" &&
      form.experience != null
        ? Number(form.experience)
        : null,

    skills_tech_stack:
      skills || null,

    current_opportunity:
      form.opportunity || null,

    opportunity_stage:
      form.stage || null,

    training:
      trainingParts.join(" | ") ||
      null,

    comments:
      commentParts.join("\n") ||
      null,
  };
}

export function mapOpportunityFromDb(
  row,
) {
  return {
    id: row.id,
    title: row.opportunity_name,

    date:
      row.opportunity_date ?? "",

    stage: row.stage ?? "",

    status:
      OUTCOME_TO_STATUS[
        row.outcome
      ] ??
      "customer_evaluation",

    badges: row.stage
      ? [row.stage]
      : [],

    description: row.notes ?? "",
  };
}

export function mapOpportunityToDb(
  associateId,
  form,
) {
  return {
    associate_id: associateId,

    opportunity_name:
      form.title,

    opportunity_date:
      form.date || null,

    stage:
      form.stage || null,

    outcome:
      STATUS_TO_OUTCOME[
        form.status
      ] ?? "Pending",

    notes:
      form.description || null,
  };
}

export function mapTrainingFromDb(row) {
  return {
    id: row.id,

    title: row.training_topic,

    startDate:
      row.start_date ?? "",

    completionDate:
      row.completion_date ?? "",

    date:
      row.completion_date ??
      row.start_date ??
      "",

    status:
      TRAINING_STATUS_TO_UI[
        row.status
      ] ??
      "not_started",

    badges: row.status
      ? [row.status]
      : [],

    assignedBy:
      row.assigned_by ?? "",

    description:
      row.notes ?? "",
  };
}

export function mapTrainingToDb(
  associateId,
  form,
) {
  return {
    associate_id: associateId,

    training_topic:
      form.title,

    start_date:
      form.startDate || null,

    completion_date:
      form.completionDate ||
      null,

    status:
      TRAINING_STATUS_TO_DB[
        form.status
      ] ?? "Not started",

    assigned_by:
      form.assignedBy || null,

    notes:
      form.description || null,
  };
}