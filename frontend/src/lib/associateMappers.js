const OUTCOME_TO_STATUS = {
  // Current statuses
  "Customer Evaluation": "customer_evaluation",
  Selected: "selected",
  Rejected: "rejected",

  // Legacy outcomes
  Pending: "customer_evaluation",
  Cleared: "selected",
  "Not cleared": "rejected",
  Withdrawn: "rejected",
};

const STATUS_TO_OUTCOME = {
  customer_evaluation: "Customer Evaluation",
  selected: "Selected",
  rejected: "Rejected",
};

/**
 * Map Add Associate "Opportunity Stage"
 * labels to journey status keys.
 */
export const STAGE_TO_OPPORTUNITY_STATUS = {
  "Customer Evaluation": "customer_evaluation",
  Selected: "selected",
  Rejected: "rejected",
};

/**
 * Allowed opportunity statuses.
 */
export const OPPORTUNITY_STATUSES = [
  "Customer Evaluation",
  "Selected",
  "Rejected",
];

export function resolveOpportunityOutcome(statusOrLabel) {
  if (!statusOrLabel) {
    return "Customer Evaluation";
  }

  if (OPPORTUNITY_STATUSES.includes(statusOrLabel)) {
    return statusOrLabel;
  }

  return (
    STATUS_TO_OUTCOME[statusOrLabel] ??
    "Customer Evaluation"
  );
}

/* =========================================================
   TRAINING
========================================================= */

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

/* =========================================================
   RIF
========================================================= */

export const RIF_STATUSES = [
  "RIF",
  "RIF Initiated",
];

export function isRifStatus(status) {
  return RIF_STATUSES.includes(status);
}

/* =========================================================
   DATE HELPERS
========================================================= */

export function getTodayISO() {
  const today = new Date();

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

/**
 * When status is Proposed,
 * automatically use today's date.
 */
export function resolveAllocationDate(form = {}) {
  if (form.status === "Proposed") {
    return form.allocationDate || getTodayISO();
  }

  return form.allocationDate || null;
}

export function isDateInCurrentQuarter(
  isoDate,
  now = new Date()
) {
  if (!isoDate) {
    return false;
  }

  const date = new Date(isoDate);

  if (Number.isNaN(date.getTime())) {
    return false;
  }

  const month = now.getMonth();
  const year = now.getFullYear();

  let startMonth = 0;

  if (month >= 6 && month <= 8) {
    startMonth = 6;
  } else if (month >= 9 && month <= 11) {
    startMonth = 9;
  } else if (month >= 3 && month <= 5) {
    startMonth = 3;
  } else {
    startMonth = 0;
  }

  const start = new Date(
    year,
    startMonth,
    1
  );

  const end = new Date(
    year,
    startMonth + 3,
    0,
    23,
    59,
    59,
    999
  );

  return date >= start && date <= end;
}

export function calcBenchDays(benchStartDate) {
  if (!benchStartDate) {
    return 0;
  }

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

/* =========================================================
   COMMENTS
========================================================= */

function extractGradeFromComments(comments) {
  const match = String(comments ?? "").match(
    /^Grade:\s*(.+)$/m
  );

  return match
    ? match[1].trim()
    : "";
}

function stripMetaFromComments(comments) {
  return String(comments ?? "")
    .split("\n")
    .filter(
      (line) =>
        !/^Grade:\s*/i.test(line) &&
        !/^Location:\s*/i.test(line) &&
        !/^Released Customer:\s*/i.test(line) &&
        !/^LWD:\s*/i.test(line)
    )
    .join("\n")
    .trim();
}

/* =========================================================
   ASSOCIATE FROM DB
========================================================= */

export function mapAssociateFromDb(
  row,
  opportunities = [],
  trainings = []
) {
  const commentsRaw = row?.comments ?? "";
  const grade =
    row?.grade || extractGradeFromComments(commentsRaw);

  const empId = row?.employee_id ?? row?.emp_id ?? "";
  const name = row?.full_name ?? row?.name ?? "";
  const phone = row?.contact_number ?? row?.phone ?? "";
  const skills = row?.skills_tech_stack ?? row?.skills ?? "";
  const oppsList = (row?.opportunities ?? opportunities).map(mapOpportunityFromDb);
  const latestOpp = oppsList[0];

  const rawOpp = row?.current_opportunity ?? row?.opportunity;
  const opportunity = (rawOpp && rawOpp !== "-" && rawOpp !== "—") ? rawOpp : (latestOpp?.title || "-");

  const rawStage = row?.opportunity_stage ?? row?.stage;
  const stage = (rawStage && rawStage !== "-" && rawStage !== "—") ? rawStage : (latestOpp?.stage || "-");

  const trainingsList = (row?.trainings ?? trainings).map(mapTrainingFromDb);
  const latestTraining = trainingsList[0];
  const training = row?.training || latestTraining?.title || "";

  const practiceName = row?.practices?.name ?? row?.practice_name ?? "";
  const subPracticeName = row?.sub_practices?.name ?? row?.sub_practice_name ?? "";

  return {
    // Identity
    id: empId,
    empId: empId,
    name: name,
    phone: phone,
    email: row?.email ?? "",

    // Practice
    practiceId: row?.practice_id ?? null,
    practiceName: practiceName,

    // Sub Practice
    subPracticeId: row?.sub_practice_id ?? null,
    subPracticeName: subPracticeName,

    // Status
    status: row?.status ?? "",
    grade: grade ?? "",

    // Profile
    location: row?.location ?? "",
    releasedCustomer: row?.released_customer ?? "",

    // Dates
    benchStartDate: row?.bench_start_date ?? "",
    lwdDate: row?.lwd_date ?? "",
    allocationDate: row?.allocation_date ?? "",

    // Bench
    benchDays: row?.bench_days !== undefined ? row.bench_days : calcBenchDays(row?.bench_start_date),

    // Skills
    skills: skills,

    // Deployment
    opportunity: opportunity || "-",
    stage: stage || "-",

    // Training
    training: training,

    // Comments
    comments: stripMetaFromComments(commentsRaw),

    // Journeys
    opportunities: oppsList,
    trainings: trainingsList,
  };
}

/* =========================================================
   ASSOCIATE TO DB
========================================================= */

export function mapAssociateToDb(form) {
  const skills = Array.isArray(form.skills)
    ? form.skills.join(", ")
    : form.skills;

  const commentParts = [
    form.comments,

    form.location
      ? `Location: ${form.location}`
      : "",

    form.releasedCustomer
      ? `Released Customer: ${form.releasedCustomer}`
      : "",
  ].filter(Boolean);

  const rif = isRifStatus(
    form.status
  );

  const practiceId =
    form.practiceId !== null &&
    form.practiceId !== undefined &&
    form.practiceId !== ""
      ? Number(form.practiceId)
      : null;

  const subPracticeId =
    form.subPracticeId !== null &&
    form.subPracticeId !== undefined &&
    form.subPracticeId !== ""
      ? Number(form.subPracticeId)
      : null;

  console.log(
    "========== MAPPER FORM =========="
  );

  console.log(
    "practiceId:",
    form.practiceId
  );

  console.log(
    "subPracticeId:",
    form.subPracticeId
  );

  console.log(
    "practiceId number:",
    practiceId
  );

  console.log(
    "subPracticeId number:",
    subPracticeId
  );

  const payload = {
    /* Identity */
    emp_id:
      form.empId,

    employee_id:
      form.empId,

    name:
      form.name,

    full_name:
      form.name,

    phone:
      form.phone || null,

    contact_number:
      form.phone || null,

    email:
      form.email || null,

    /* Practice */

    practice_id:
      Number.isFinite(practiceId)
        ? practiceId
        : null,

    sub_practice_id:
      Number.isFinite(subPracticeId)
        ? subPracticeId
        : null,

    /* Status */

    status:
      form.status,

    grade:
      form.grade || null,

    /* Dates */

    bench_start_date:
      form.benchStartDate || null,

    lwd_date:
      rif && form.lwdDate
        ? form.lwdDate
        : null,

    allocation_date:
      resolveAllocationDate(form),

    /* Profile */

    experience_years:
      form.experienceYears ? Number(form.experienceYears) : null,

    location:
      form.location || null,

    released_customer:
      form.releasedCustomer || null,

    skills:
      skills || null,

    skills_tech_stack:
      skills || null,

    /* Deployment */

    opportunity:
      form.opportunity || null,

    current_opportunity:
      form.opportunity || null,

    stage:
      form.stage || null,

    opportunity_stage:
      form.stage || null,

    /* Training */

    training:
      form.trainingDetails ||
      form.training ||
      null,

    /* Comments */

    comments:
      commentParts.length
        ? commentParts.join("\n")
        : null,
  };

  console.log(
    "========== DB PAYLOAD =========="
  );

  console.log(payload);

  return payload;
}

/* =========================================================
   OPPORTUNITY
========================================================= */

export function mapOpportunityFromDb(row) {
  const status =
    OUTCOME_TO_STATUS[row?.outcome] ??
    OUTCOME_TO_STATUS[row?.stage] ??
    row?.status ??
    "customer_evaluation";

  const statusLabel =
    STATUS_TO_OUTCOME[status] ??
    row?.outcome ??
    row?.stage ??
    "Customer Evaluation";

  return {
    id: row?.id,

    title:
      row?.opportunity_name ?? row?.title ?? "",

    date:
      row?.opportunity_date ?? row?.date ?? "",

    stage:
      statusLabel,

    status,

    badges: row?.badges ?? [
      statusLabel,
    ],

    description:
      row?.notes ?? row?.description ?? "",
  };
}

export function mapOpportunityToDb(
  associateId,
  form
) {
  const outcome =
    resolveOpportunityOutcome(
      form.status ||
      form.stage
    );

  return {
    associate_id:
      associateId,

    associateId:
      associateId,

    employee_id:
      associateId,

    employeeId:
      associateId,

    title:
      form.title,

    opportunity_name:
      form.title,

    date:
      form.date || null,

    opportunity_date:
      form.date || null,

    stage:
      outcome,

    outcome,

    description:
      form.description || null,

    notes:
      form.description || null,
  };
}

/* =========================================================
   TRAINING FROM DB
========================================================= */

export function mapTrainingFromDb(row) {
  return {
    id:
      row?.id,

    title:
      row?.training_topic ?? row?.title ?? "",

    startDate:
      row?.start_date ?? row?.date ?? "",

    completionDate:
      row?.completion_date ?? "",

    date:
      row?.completion_date ??
      row?.start_date ??
      row?.date ??
      "",

    status:
      TRAINING_STATUS_TO_UI[
        row?.status
      ] ??
      row?.status ??
      "not_started",

    badges:
      row?.badges ?? (row?.status ? [row.status] : []),

    assignedBy:
      row?.assigned_by ?? "",

    description:
      row?.notes ?? row?.description ?? "",
  };
}

/* =========================================================
   TRAINING TO DB
========================================================= */

export function mapTrainingToDb(
  associateId,
  form
) {
  return {
    associate_id:
      associateId,

    associateId:
      associateId,

    employee_id:
      associateId,

    employeeId:
      associateId,

    title:
      form.title,

    training_topic:
      form.title,

    date:
      form.startDate || null,

    start_date:
      form.startDate || null,

    completion_date:
      form.completionDate || null,

    status:
      TRAINING_STATUS_TO_DB[
        form.status
      ] ??
      "Not started",

    assigned_by:
      form.assignedBy || null,

    assignedBy:
      form.assignedBy || null,

    description:
      form.description || form.notes || null,

    notes:
      form.description || form.notes || null,
  };
}
/**
 * Maps an associate imported from Excel to the DB payload.
 *
 * Unlike mapAssociateToDb(), this function resolves
 * practice/sub-practice names to their database IDs.
 */
export function mapExcelAssociateToDb(
  form,
  practiceOptions = [],
  subPracticeOptions = []
) {
  const skills = Array.isArray(form.skills)
    ? form.skills.join(", ")
    : form.skills;

  const commentParts = [
    form.comments,

    form.location
      ? `Location: ${form.location}`
      : "",

    form.releasedCustomer
      ? `Released Customer: ${form.releasedCustomer}`
      : "",
  ].filter(Boolean);

  const rif = isRifStatus(form.status);

  // -----------------------------------------------------
  // PRACTICE
  // -----------------------------------------------------

  let practiceId = form.practiceId;

  if (!practiceId && form.practice) {
    const practice = practiceOptions.find(
      (item) =>
        String(item.name ?? "").trim().toLowerCase() ===
        String(form.practice).trim().toLowerCase()
    );

    practiceId = practice?.id ?? null;
  }

  // -----------------------------------------------------
  // SUB PRACTICE
  // -----------------------------------------------------

  let subPracticeId = form.subPracticeId;

  if (!subPracticeId && form.subPractice) {
    const subPractice = subPracticeOptions.find(
      (item) =>
        String(item.name ?? "").trim().toLowerCase() ===
        String(form.subPractice).trim().toLowerCase()
    );

    subPracticeId = subPractice?.id ?? null;
  }

  // -----------------------------------------------------
  // NORMALIZE IDS
  // -----------------------------------------------------

  const normalizedPracticeId =
    practiceId !== null &&
    practiceId !== undefined &&
    practiceId !== ""
      ? Number(practiceId)
      : null;

  const normalizedSubPracticeId =
    subPracticeId !== null &&
    subPracticeId !== undefined &&
    subPracticeId !== ""
      ? Number(subPracticeId)
      : null;

  console.log("========== EXCEL MAPPER ==========");
  console.log("Practice:", form.practice);
  console.log("Practice ID:", normalizedPracticeId);
  console.log("Sub Practice:", form.subPractice);
  console.log("Sub Practice ID:", normalizedSubPracticeId);

  return {
    emp_id: form.empId,
    employee_id: form.empId,

    name: form.name,
    full_name: form.name,

    phone: form.phone || null,
    contact_number: form.phone || null,

    email: form.email || null,

    // Practice
    practice_id: Number.isFinite(normalizedPracticeId)
      ? normalizedPracticeId
      : null,

    sub_practice_id: Number.isFinite(normalizedSubPracticeId)
      ? normalizedSubPracticeId
      : null,

    // Status
    status: form.status,

    grade: form.grade || null,

    // Dates
    bench_start_date: form.benchStartDate || null,

    lwd_date:
      rif && form.lwdDate
        ? form.lwdDate
        : null,

    allocation_date:
      resolveAllocationDate(form),

    // Profile
    experience_years: form.experienceYears ? Number(form.experienceYears) : null,
    location: form.location || null,
    released_customer: form.releasedCustomer || null,

    skills: skills || null,
    skills_tech_stack:
      skills || null,

    // Deployment
    opportunity: form.opportunity || null,
    current_opportunity:
      form.opportunity || null,

    stage: form.stage || null,
    opportunity_stage:
      form.stage || null,

    // Training
    training:
      form.trainingDetails ||
      form.training ||
      null,

    // Comments
    comments:
      commentParts.length
        ? commentParts.join("\n")
        : null,
  };
}