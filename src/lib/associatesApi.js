import * as XLSX from "xlsx";

import { requireSupabase } from "./supabase";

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
 * FETCH ALL ASSOCIATES
 * ============================================================
 */

export async function fetchAssociates() {
  const { data, error } = await requireSupabase()
    .from("associates")
    .select(`
      *,
      practices (
        id,
        name
      ),
      sub_practices (
        id,
        name
      )
    `)
    .order("full_name");

  if (error) {
    throw error;
  }

  return (data ?? []).map((row) =>
    mapAssociateFromDb(row)
  );
}

/**
 * ============================================================
 * DOWNLOAD ALL ASSOCIATES AS EXCEL
 * ============================================================
 *
 * Fetches the latest associate data from Supabase
 * and downloads it as an Excel file.
 *
 * Created At is intentionally NOT included.
 * Updated At is included.
 *
 * ============================================================
 */

export async function downloadAssociatesExcel() {
  // Fetch latest data from Supabase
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
 */

export async function fetchAssociateByEmpId(
  empId
) {
  const {
    data: associate,
    error,
  } = await requireSupabase()
    .from("associates")
    .select(`
      *,
      practices (
        id,
        name
      ),
      sub_practices (
        id,
        name
      )
    `)
    .eq("employee_id", empId)
    .single();

  if (error) {
    throw error;
  }

  const [
    opportunitiesResult,
    trainingsResult,
  ] = await Promise.all([
    requireSupabase()
      .from("opportunities")
      .select("*")
      .eq("associate_id", empId)
      .order("opportunity_date", {
        ascending: false,
      }),

    requireSupabase()
      .from("trainings")
      .select("*")
      .eq("associate_id", empId)
      .order("start_date", {
        ascending: false,
      }),
  ]);

  if (opportunitiesResult.error) {
    throw opportunitiesResult.error;
  }

  if (trainingsResult.error) {
    throw trainingsResult.error;
  }

  return mapAssociateFromDb(
    associate,
    opportunitiesResult.data ?? [],
    trainingsResult.data ?? []
  );
}

/**
 * ============================================================
 * EMPLOYEE ID EXISTS
 * ============================================================
 */

export async function employeeIdExists(
  empId
) {
  const {
    data,
    error,
  } = await requireSupabase()
    .from("associates")
    .select("employee_id")
    .eq("employee_id", empId)
    .maybeSingle();

  if (error) {
    throw error;
  }

  return Boolean(data);
}

/**
 * ============================================================
 * CREATE ASSOCIATE
 * ============================================================
 */

export async function createAssociate(
  formValues
) {
  const supabase =
    requireSupabase();

  const associatePayload =
    mapAssociateToDb(formValues);

  console.log(
    "FORM VALUES:",
    formValues
  );

  console.log(
    "PAYLOAD:",
    associatePayload
  );

  const {
    data,
    error,
  } = await supabase
    .from("associates")
    .insert(associatePayload)
    .select()
    .single();

  console.log(
    "INSERTED ROW:",
    data
  );

  if (error) {
    console.error(
      "INSERT ERROR:",
      error
    );

    throw error;
  }

  const associateId =
    associatePayload.employee_id;

  /**
   * Seed Opportunity
   */
  if (
    formValues.opportunity?.trim()
  ) {
    const opportunityPayload =
      mapOpportunityToDb(
        associateId,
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

    const {
      error: opportunityError,
    } = await supabase
      .from("opportunities")
      .insert(
        opportunityPayload
      );

    if (opportunityError) {
      throw opportunityError;
    }
  }

  /**
   * Seed Training
   */
  if (
    formValues.trainingName?.trim()
  ) {
    const trainingPayload =
      mapTrainingToDb(
        associateId,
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

    const {
      error: trainingError,
    } = await supabase
      .from("trainings")
      .insert(
        trainingPayload
      );

    if (trainingError) {
      throw trainingError;
    }
  }

  return associateId;
}

/**
 * ============================================================
 * BULK CREATE ASSOCIATES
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

  const {
    data,
    error,
  } = await requireSupabase()
    .from("associates")
    .upsert(payload, {
      onConflict: "employee_id",
    })
    .select("employee_id");

  if (error) {
    throw error;
  }

  return data ?? [];
}

/**
 * ============================================================
 * UPDATE ASSOCIATE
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

  const {
    error,
  } = await requireSupabase()
    .from("associates")
    .update(payload)
    .eq("employee_id", empId);

  if (error) {
    throw error;
  }
}

/**
 * ============================================================
 * CREATE OPPORTUNITY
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

  const {
    data,
    error,
  } = await requireSupabase()
    .from("opportunities")
    .insert(payload)
    .select("id")
    .single();

  if (error) {
    throw error;
  }

  return data.id;
}

/**
 * ============================================================
 * UPDATE OPPORTUNITY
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

  const {
    error,
  } = await requireSupabase()
    .from("opportunities")
    .update(payload)
    .eq("id", id);

  if (error) {
    throw error;
  }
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
 * ============================================================
 */

export async function fetchAssociatesForExport() {
  const { data, error } = await requireSupabase()
    .from("associates")
    .select(`
      *,
      practices (
        id,
        name
      ),
      sub_practices (
        id,
        name
      )
    `)
    .order("full_name");

  if (error) {
    throw error;
  }

  return data ?? [];
}

/**
 * ============================================================
 * CREATE TRAINING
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

  const {
    data,
    error,
  } = await requireSupabase()
    .from("trainings")
    .insert(payload)
    .select("id")
    .single();

  if (error) {
    throw error;
  }

  return data.id;
}

/**
 * ============================================================
 * UPDATE TRAINING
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

  const {
    error,
  } = await requireSupabase()
    .from("trainings")
    .update(payload)
    .eq("id", id);

  if (error) {
    throw error;
  }
}