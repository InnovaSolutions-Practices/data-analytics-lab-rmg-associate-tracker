import * as XLSX from "xlsx";

import { apiClient } from "./apiClient";

import {
  getTodayISO,
  mapAssociateFromDb,
  mapAssociateToDb,
  mapOpportunityToDb,
  mapTrainingToDb,
  STAGE_TO_OPPORTUNITY_STATUS,
} from "./associateMappers";

/**
 * ============================================================
 * REST API ENDPOINT REFERENCE
 * ============================================================
 *
 * GET    /api/associates                     → list all associates
 * GET    /api/associates/:empId              → single associate (with opportunities & trainings)
 * GET    /api/associates/:empId/exists       → { exists: boolean }
 * POST   /api/associates                     → create associate (+ optional seed data)
 * PUT    /api/associates/:empId              → update associate fields
 * POST   /api/associates/bulk               → upsert multiple associates
 * GET    /api/associates/export             → raw rows for Excel export
 *
 * POST   /api/opportunities                 → create opportunity
 * PUT    /api/opportunities/:id             → update opportunity
 *
 * POST   /api/trainings                     → create training
 * PUT    /api/trainings/:id                 → update training
 *
 * ============================================================
 */

/**
 * ============================================================
 * FETCH ALL ASSOCIATES
 * ============================================================
 */

export async function fetchAssociates() {
  const data = await apiClient.get("/api/associates");

  return (data ?? []).map((row) =>
    mapAssociateFromDb(row)
  );
}

/**
 * ============================================================
 * DOWNLOAD ALL ASSOCIATES AS EXCEL
 * ============================================================
 *
 * Fetches the latest associate data from the backend
 * and downloads it as an Excel file.
 *
 * Created At is intentionally NOT included.
 * Updated At is included.
 *
 * ============================================================
 */

export async function downloadAssociatesExcel() {
  // Fetch latest data from the backend
  const associates = await fetchAssociates();

  if (!associates.length) {
    throw new Error(
      "There are no associates to export."
    );
  }

  /**
   * Convert associates into Excel rows
   */
  const rows = associates.map((associate) => ({
    "Employee ID":
      associate.empId ?? "",

    "Full Name":
      associate.name ?? "",

    "Contact Number":
      associate.phone ?? "",

    Email:
      associate.email ?? "",

    Status:
      associate.status ?? "",

    "Bench Start Date":
      associate.benchStartDate ?? "",

    "Experience Years":
      associate.experienceYears ?? "",

    "Skills & Tech Stack":
      Array.isArray(associate.skills)
        ? associate.skills.join(", ")
        : associate.skills ?? "",

    "Current Opportunity":
      associate.opportunity ?? "",

    "Opportunity Stage":
      associate.stage ?? "",

    Training:
      associate.training ?? "",

    Comments:
      associate.comments ?? "",

    Grade:
      associate.grade ?? "",

    "LWD Date":
      associate.lwdDate ?? "",

    "Allocation Date":
      associate.allocationDate ?? "",

    "Practice ID":
      associate.practiceId ?? "",

    Practice:
      associate.practiceName ?? "",

    "Sub Practice ID":
      associate.subPracticeId ?? "",

    "Sub Practice":
      associate.subPracticeName ?? "",

    "Updated At":
      associate.updatedAt
        ? new Date(
            associate.updatedAt
          ).toLocaleString()
        : "",
  }));

  /**
   * Create worksheet
   */
  const worksheet =
    XLSX.utils.json_to_sheet(rows);

  /**
   * Set column widths
   */
  worksheet["!cols"] = [
    { wch: 16 }, // Employee ID
    { wch: 28 }, // Full Name
    { wch: 18 }, // Contact Number
    { wch: 32 }, // Email
    { wch: 18 }, // Status
    { wch: 18 }, // Bench Start Date
    { wch: 18 }, // Experience Years
    { wch: 45 }, // Skills
    { wch: 30 }, // Current Opportunity
    { wch: 24 }, // Opportunity Stage
    { wch: 30 }, // Training
    { wch: 45 }, // Comments
    { wch: 12 }, // Grade
    { wch: 18 }, // LWD Date
    { wch: 18 }, // Allocation Date
    { wch: 15 }, // Practice ID
    { wch: 25 }, // Practice
    { wch: 18 }, // Sub Practice ID
    { wch: 30 }, // Sub Practice
    { wch: 25 }, // Updated At
  ];

  /**
   * Create workbook
   */
  const workbook =
    XLSX.utils.book_new();

  /**
   * Add worksheet
   */
  XLSX.utils.book_append_sheet(
    workbook,
    worksheet,
    "Associates"
  );

  /**
   * Generate filename
   */
  const now = new Date();

  const date =
    now.toISOString().slice(0, 10);

  const time =
    now
      .toTimeString()
      .slice(0, 8)
      .replace(/:/g, "-");

  const fileName =
    `RMG_Associates_${date}_${time}.xlsx`;

  /**
   * Download Excel
   */
  XLSX.writeFile(
    workbook,
    fileName
  );

  return {
    count: associates.length,
    fileName,
  };
}

/**
 * ============================================================
 * FETCH ASSOCIATE BY EMPLOYEE ID
 * ============================================================
 *
 * The backend endpoint is expected to return the associate with
 * embedded opportunities and trainings arrays. Example shape:
 *
 * {
 *   employee_id: "...",
 *   ...,
 *   opportunities: [...],
 *   trainings: [...],
 *   practices: { id, name },
 *   sub_practices: { id, name },
 * }
 *
 * ============================================================
 */

export async function fetchAssociateByEmpId(
  empId
) {
  const data = await apiClient.get(
    `/api/associates/${encodeURIComponent(empId)}`
  );

  const opportunities =
    data?.opportunities ?? [];

  const trainings =
    data?.trainings ?? [];

  return mapAssociateFromDb(
    data,
    opportunities,
    trainings
  );
}

/**
 * ============================================================
 * EMPLOYEE ID EXISTS
 * ============================================================
 *
 * .NET endpoint:
 *   GET /api/associates/{empId}/exists
 *   → 200 { exists: true } | 200 { exists: false }
 *
 * ============================================================
 */

export async function employeeIdExists(
  empId
) {
  const result = await apiClient.get(
    `/api/associates/${encodeURIComponent(empId)}/exists`
  );

  return Boolean(result?.exists);
}

/**
 * ============================================================
 * CREATE ASSOCIATE
 * ============================================================
 *
 * Sends the associate payload in a single request.
 * If an initial opportunity or training was entered in the form,
 * they are included in the body so the backend can insert them
 * transactionally.
 *
 * .NET endpoint:
 *   POST /api/associates
 *   Body: { ...associateFields, initialOpportunity?, initialTraining? }
 *   → 201 { employee_id: "..." } | 200
 *
 * ============================================================
 */

export async function createAssociate(
  formValues
) {
  const associatePayload =
    mapAssociateToDb(formValues);

  const body = { ...associatePayload };

  /**
   * Seed Opportunity
   */
  if (
    formValues.opportunity?.trim()
  ) {
    body.opportunity = formValues.opportunity.trim();
    body.stage = formValues.stage || null;

    body.initialOpportunity =
      mapOpportunityToDb(
        associatePayload.employee_id,
        {
          title:
            formValues.opportunity.trim(),

          date:
            formValues.availabilityDate ||
            getTodayISO(),

          status:
            STAGE_TO_OPPORTUNITY_STATUS[
              formValues.stage
            ] ??
            "customer_evaluation",

          description:
            formValues.comments ||
            null,
        }
      );
  }

  /**
   * Seed Training
   */
  if (
    formValues.trainingName?.trim()
  ) {
    body.training_name = formValues.trainingName.trim();
    body.training_status = formValues.trainingStatus || "not_started";
    body.training_assigned_by = formValues.assignedBy || null;
    body.training_start_date = formValues.trainingStartDate || getTodayISO();
    body.training_completion_date = formValues.trainingCompletionDate || null;
    body.training_description = formValues.trainingDescription || null;

    body.initialTraining =
      mapTrainingToDb(
        associatePayload.employee_id,
        {
          title:
            formValues.trainingName.trim(),

          assignedBy:
            formValues.assignedBy,

          status:
            formValues.trainingStatus ||
            "not_started",

          startDate:
            formValues.trainingStartDate ||
            getTodayISO(),

          completionDate:
            formValues.trainingCompletionDate,

          description:
            formValues.trainingDescription,
        }
      );
  }

  await apiClient.post(
    "/api/associates",
    body
  );

  return associatePayload.employee_id;
}

/**
 * ============================================================
 * BULK CREATE ASSOCIATES
 * ============================================================
 *
 * .NET endpoint:
 *   POST /api/associates/bulk
 *   Body: AssociateDbPayload[]
 *   → 200 { employee_id: string }[]
 *
 * ============================================================
 */

export async function bulkCreateAssociates(
  rows
) {
  const payload = rows.map(
    (row) =>
      row.dbPayload
        ? row.dbPayload
        : mapAssociateToDb(
            row.mapped ?? row
          )
  );

  const data = await apiClient.post(
    "/api/associates/bulk",
    payload
  );

  return data ?? [];
}

/**
 * ============================================================
 * UPDATE ASSOCIATE
 * ============================================================
 *
 * .NET endpoint:
 *   PUT /api/associates/{empId}
 *   Body: AssociateUpdatePayload (employee_id excluded)
 *   → 204 No Content
 *
 * ============================================================
 */

export async function updateAssociate(
  empId,
  formValues
) {
  const payload =
    mapAssociateToDb({
      ...formValues,
      empId,
    });

  delete payload.employee_id;
  delete payload.emp_id;

  await apiClient.put(
    `/api/associates/${encodeURIComponent(empId)}`,
    payload
  );
}

/**
 * ============================================================
 * CREATE OPPORTUNITY
 * ============================================================
 *
 * .NET endpoint:
 *   POST /api/opportunities
 *   Body: OpportunityDbPayload
 *   → 201 { id: number }
 *
 * ============================================================
 */

export async function createOpportunity(
  associateId,
  form
) {
  const payload =
    mapOpportunityToDb(
      associateId,
      form
    );

  const data = await apiClient.post(
    "/api/opportunities",
    payload
  );

  return data?.id;
}

/**
 * ============================================================
 * UPDATE OPPORTUNITY
 * ============================================================
 *
 * .NET endpoint:
 *   PUT /api/opportunities/{id}
 *   Body: OpportunityUpdatePayload (associate_id excluded)
 *   → 204 No Content
 *
 * ============================================================
 */

export async function updateOpportunity(
  id,
  associateId,
  form
) {
  const {
    associate_id,
    ...payload
  } = mapOpportunityToDb(
    associateId,
    form
  );

  await apiClient.put(
    `/api/opportunities/${id}`,
    payload
  );
}

/**
 * ============================================================
 * FETCH ASSOCIATES FOR EXCEL EXPORT
 * ============================================================
 *
 * Returns raw database rows with Practice and Sub Practice
 * relationships included.
 *
 * This is used specifically by excelexport.js.
 *
 * .NET endpoint:
 *   GET /api/associates/export
 *   → AssociateExportRow[] (snake_case, includes practices & sub_practices)
 *
 * ============================================================
 */

export async function fetchAssociatesForExport() {
  const data = await apiClient.get(
    "/api/associates/export"
  );

  return data ?? [];
}

/**
 * ============================================================
 * CREATE TRAINING
 * ============================================================
 *
 * .NET endpoint:
 *   POST /api/trainings
 *   Body: TrainingDbPayload
 *   → 201 { id: number }
 *
 * ============================================================
 */

export async function createTraining(
  associateId,
  form
) {
  const payload =
    mapTrainingToDb(
      associateId,
      form
    );

  const data = await apiClient.post(
    "/api/trainings",
    payload
  );

  return data?.id;
}

/**
 * ============================================================
 * UPDATE TRAINING
 * ============================================================
 *
 * .NET endpoint:
 *   PUT /api/trainings/{id}
 *   Body: TrainingUpdatePayload (associate_id excluded)
 *   → 204 No Content
 *
 * ============================================================
 */

export async function updateTraining(
  id,
  associateId,
  form
) {
  const {
    associate_id,
    ...payload
  } = mapTrainingToDb(
    associateId,
    form
  );

  await apiClient.put(
    `/api/trainings/${id}`,
    payload
  );
}