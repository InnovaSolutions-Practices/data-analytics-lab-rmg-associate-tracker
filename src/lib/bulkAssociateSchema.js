import { z } from "zod";

import { isRifStatus } from "./associateMappers";

/** Status values from official RMG Template.xlsx (Type/Status column) */
export const ALLOWED_STATUSES = [
  "Available",
  "Allocated",
  "Proposed",
  "Inactive",
  "RIF Initiated",
];

/** Legacy statuses still accepted for older templates / manual entry */
export const LEGACY_STATUSES = ["RIF", "On Leave", "Shadow"];

export const ALL_STATUSES = [...ALLOWED_STATUSES, ...LEGACY_STATUSES];

export const bulkAssociateRowSchema = z
  .object({
    empId: z.string().min(1, "Emp ID is required"),
    name: z.string().min(2, "Name must be at least 2 characters"),
    grade: z.string().optional().or(z.literal("")),
    phone: z
      .string()
      .optional()
      .or(z.literal(""))
      .refine((val) => !val || /^[6-9]\d{9}$/.test(val), {
        message: "Contact must be a valid 10-digit mobile number",
      }),
    email: z
      .string()
      .email("Email must be valid")
      .optional()
      .or(z.literal("")),
    location: z.string().optional().or(z.literal("")),
    releasedCustomer: z.string().optional().or(z.literal("")),
    status: z.enum(ALL_STATUSES, {
      message: `Type/Status must be one of: ${ALLOWED_STATUSES.join(", ")}`,
    }),
    benchStartDate: z
      .string()
      .min(1, "Bench Start Date is required (excel or manual)"),
    lwdDate: z.string().optional().or(z.literal("")),
    skills: z.string().optional().or(z.literal("")),
    opportunity: z.string().optional().or(z.literal("")),
    stage: z.string().optional().or(z.literal("")),
    trainingDetails: z.string().optional().or(z.literal("")),
    comments: z.string().optional().or(z.literal("")),
    trainingRequired: z.boolean().optional(),
  })
  .superRefine((data, ctx) => {
    if (isRifStatus(data.status) && !data.lwdDate) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "LWD / Rolloff date is required for RIF statuses",
        path: ["lwdDate"],
      });
    }

    if (!isRifStatus(data.status) && data.lwdDate) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "LWD applies only to RIF / RIF Initiated statuses",
        path: ["lwdDate"],
      });
    }
  });

export function validateBulkRows(rows) {
  const errors = [];
  const validRows = [];
  const seenEmpIds = new Set();

  for (const row of rows) {
    const rowErrors = [];

    if (seenEmpIds.has(row.mapped.empId)) {
      rowErrors.push(`Duplicate Emp ID "${row.mapped.empId}" in file`);
    } else if (row.mapped.empId) {
      seenEmpIds.add(row.mapped.empId);
    }

    const result = bulkAssociateRowSchema.safeParse(row.mapped);

    if (!result.success) {
      for (const issue of result.error.issues) {
        rowErrors.push(issue.message);
      }
    }

    if (rowErrors.length) {
      errors.push({
        rowNumber: row.rowNumber,
        empId: row.mapped.empId || "—",
        name: row.mapped.name || "—",
        messages: rowErrors,
      });
    } else {
      validRows.push({ ...row, mapped: result.data });
    }
  }

  return { validRows, errors, templateFormat: rows[0]?.templateFormat ?? "rmg" };
}
