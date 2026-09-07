import { z } from "zod";

import { isRifStatus } from "./associateMappers";

/**
 * Allowed Type/Status values only
 */
export const ALLOWED_STATUSES = [
  "Available",
  "Proposed",
  "Inactive",
  "RIF Initiated",
  "RIF",
];

/**
 * Bulk Associate Row Schema
 */
export const bulkAssociateRowSchema = z
  .object({
    // =====================================================
    // BASIC DETAILS
    // =====================================================

    empId: z
      .string()
      .min(1, "Emp ID is required"),

    name: z
      .string()
      .min(2, "Name must be at least 2 characters"),

    grade: z
      .string()
      .optional()
      .or(z.literal("")),

    phone: z
      .string()
      .optional()
      .or(z.literal(""))
      .refine(
        (val) =>
          !val ||
          /^[6-9]\d{9}$/.test(val),
        {
          message:
            "Contact must be a valid 10-digit mobile number",
        }
      ),

    email: z
      .string()
      .email("Email must be valid")
      .optional()
      .or(z.literal("")),

    location: z
      .string()
      .optional()
      .or(z.literal("")),

    releasedCustomer: z
      .string()
      .optional()
      .or(z.literal("")),

    // =====================================================
    // STATUS
    // =====================================================

    status: z.enum(ALLOWED_STATUSES, {
      message: `Type/Status must be one of: ${ALLOWED_STATUSES.join(
        ", "
      )}`,
    }),

    // =====================================================
    // PRACTICE
    // =====================================================

    practiceId: z
      .string()
      .optional()
      .or(z.literal("")),

    practiceName: z
      .string()
      .min(1, "Practice is required"),

    // =====================================================
    // SUB PRACTICE
    // =====================================================

    subPracticeId: z
      .string()
      .optional()
      .or(z.literal("")),

    subPracticeName: z
      .string()
      .min(1, "Sub Practice is required"),

    // =====================================================
    // DATES
    // =====================================================

    benchStartDate: z
      .string()
      .min(
        1,
        "Bench Start Date is required (excel or manual)"
      ),

    lwdDate: z
      .string()
      .optional()
      .or(z.literal("")),

    allocationDate: z
      .string()
      .optional()
      .or(z.literal("")),

    // =====================================================
    // SKILLS
    // =====================================================

    skills: z
      .string()
      .optional()
      .or(z.literal("")),

    // =====================================================
    // OPPORTUNITY / JOURNEY
    // =====================================================

    opportunity: z
      .string()
      .optional()
      .or(z.literal("")),

    stage: z
      .string()
      .optional()
      .or(z.literal("")),

    trainingDetails: z
      .string()
      .optional()
      .or(z.literal("")),

    trainingRequired: z
      .boolean()
      .optional(),

    // =====================================================
    // COMMENTS
    // =====================================================

    comments: z
      .string()
      .optional()
      .or(z.literal("")),
  })

  // =======================================================
  // CONDITIONAL VALIDATION
  // =======================================================
  .superRefine((data, ctx) => {
    // -----------------------------------------------------
    // RIF -> LWD REQUIRED
    // -----------------------------------------------------

    if (
      isRifStatus(data.status) &&
      !data.lwdDate
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message:
          "LWD / Rolloff date is required for RIF / RIF Initiated",
        path: ["lwdDate"],
      });
    }

    // -----------------------------------------------------
    // NON-RIF -> LWD NOT ALLOWED
    // -----------------------------------------------------

    if (
      !isRifStatus(data.status) &&
      data.lwdDate
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message:
          "LWD applies only to RIF / RIF Initiated statuses",
        path: ["lwdDate"],
      });
    }

    // -----------------------------------------------------
    // PROPOSED -> ALLOCATION DATE
    // -----------------------------------------------------

    if (
      data.status === "Proposed" &&
      !data.allocationDate
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message:
          "Allocation Date is required for Proposed status",
        path: ["allocationDate"],
      });
    }
  });

/**
 * Validate all parsed Excel rows
 */
export function validateBulkRows(rows) {
  const errors = [];
  const validRows = [];
  const seenEmpIds = new Set();

  for (const row of rows) {
    const rowErrors = [];

    // =====================================================
    // DUPLICATE EMP ID
    // =====================================================

    if (
      seenEmpIds.has(row.mapped.empId)
    ) {
      rowErrors.push(
        `Duplicate Emp ID "${row.mapped.empId}" in file`
      );
    } else if (row.mapped.empId) {
      seenEmpIds.add(
        row.mapped.empId
      );
    }

    // =====================================================
    // ZOD VALIDATION
    // =====================================================

    const result =
      bulkAssociateRowSchema.safeParse(
        row.mapped
      );

    if (!result.success) {
      for (const issue of result.error.issues) {
        rowErrors.push(
          issue.message
        );
      }
    }

    // =====================================================
    // INVALID ROW
    // =====================================================

    if (rowErrors.length) {
      errors.push({
        rowNumber:
          row.rowNumber,

        empId:
          row.mapped.empId ||
          "—",

        name:
          row.mapped.name ||
          "—",

        messages:
          rowErrors,
      });
    }

    // =====================================================
    // VALID ROW
    // =====================================================

    else {
      validRows.push({
        ...row,
        mapped: result.data,
      });
    }
  }

  // =======================================================
  // RESULT
  // =======================================================

  return {
    validRows,
    errors,
    templateFormat:
      rows[0]?.templateFormat ??
      "rmg",
  };
}