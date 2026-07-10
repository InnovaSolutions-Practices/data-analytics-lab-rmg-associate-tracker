import { z } from "zod";

/** Status values from official RMG Template.xlsx (Type/Status column) */
export const ALLOWED_STATUSES = [
  "Available",
  "Allocated",
  "Proposed",
  "Inactive",
  "RIF Initiated",
];

/** Legacy statuses still accepted for older templates */
export const LEGACY_STATUSES = ["RIF", "On Leave", "Shadow"];

export const ALL_STATUSES = [...ALLOWED_STATUSES, ...LEGACY_STATUSES];

export const ALLOWED_STAGES = [
  "Identified",
  "Submitted",
  "Customer eval",
  "Interview scheduled",
  "Confirmed",
  "Closed",
];

export const bulkAssociateRowSchema = z.object({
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
  benchStartDate: z.string().optional().or(z.literal("")),
  experience: z.union([
    z.coerce.number().min(0, "Experience cannot be negative").max(40),
    z.literal(""),
  ]),
  skills: z.string().optional().or(z.literal("")),
  opportunity: z.string().optional().or(z.literal("")),
  stage: z
    .string()
    .optional()
    .or(z.literal(""))
    .refine((val) => !val || ALLOWED_STAGES.includes(val), {
      message: `Opportunity Stage must be one of: ${ALLOWED_STAGES.join(", ")}`,
    }),
  trainingDetails: z.string().optional().or(z.literal("")),
  trainingDuration: z.string().optional().or(z.literal("")),
  comments: z.string().optional().or(z.literal("")),
  trainingRequired: z.boolean().optional(),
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
