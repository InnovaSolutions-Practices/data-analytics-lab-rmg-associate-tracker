import { z } from "zod";

import { isRifStatus } from "./associateMappers";
import { ALLOWED_STATUSES } from "./bulkAssociateSchema";

export const associateSchema = z
  .object({
    // Identity
    empId: z.string().min(1, "Employee ID is required"),

    name: z
      .string()
      .min(3, "Name must be at least 3 characters"),

    phone: z
      .string()
      .regex(
        /^[6-9]\d{9}$/,
        "Enter a valid 10-digit mobile number"
      )
      .optional()
      .or(z.literal("")),

    email: z
      .string()
      .email("Enter a valid email")
      .optional()
      .or(z.literal("")),

    // Practice
    practiceId: z
      .string()
      .min(1, "Practice is required"),

    subPracticeId: z
      .string()
      .optional()
      .or(z.literal("")),

    // Status
    status: z
      .string()
      .min(1, "Status is required")
      .refine(
        (val) => ALLOWED_STATUSES.includes(val),
        {
          message: "Select a valid status",
        }
      ),

    grade: z
      .string()
      .min(1, "Grade is required"),

    benchStartDate: z
      .string()
      .min(1, "Bench Start Date is required"),

    lwdDate: z
      .string()
      .optional()
      .or(z.literal("")),

    // Skills
    primarySkill: z
      .string()
      .optional()
      .or(z.literal("")),

    secondarySkill: z
      .string()
      .optional()
      .or(z.literal("")),

    skills: z
      .string()
      .min(5, "Enter at least one skill"),

    // Deployment
    opportunity: z
      .string()
      .optional()
      .or(z.literal("")),

    stage: z
      .enum([
        "Customer Evaluation",
        "Selected",
        "Rejected",
      ])
      .optional()
      .or(z.literal("")),

    availabilityDate: z
      .string()
      .optional()
      .or(z.literal("")),

    trainingRequired: z
      .enum(["Yes", "No"])
      .optional()
      .or(z.literal("")),

    // Training
    trainingName: z
      .string()
      .optional()
      .or(z.literal("")),

    assignedBy: z
      .string()
      .optional()
      .or(z.literal("")),

    trainingStatus: z
      .enum([
        "not_started",
        "in_progress",
        "completed",
      ])
      .optional()
      .or(z.literal("")),

    trainingStartDate: z
      .string()
      .optional()
      .or(z.literal("")),

    trainingCompletionDate: z
      .string()
      .optional()
      .or(z.literal("")),

    trainingDescription: z
      .string()
      .optional()
      .or(z.literal("")),

    comments: z
      .string()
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
  })
  .superRefine((data, ctx) => {
    if (isRifStatus(data.status) && !data.lwdDate) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "LWD is required for RIF / RIF Initiated",
        path: ["lwdDate"],
      });
    }

    if (data.practiceId && !data.subPracticeId) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Sub Practice is required",
        path: ["subPracticeId"],
      });
    }
  });