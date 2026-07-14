import { z } from "zod";

import { isRifStatus } from "./associateMappers";
import { ALL_STATUSES } from "./bulkAssociateSchema";

export const associateSchema = z
  .object({
    empId: z.string().min(1, "Employee ID is required"),

    name: z.string().min(3, "Name must be at least 3 characters"),

    phone: z
      .string()
      .regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit mobile number")
      .optional()
      .or(z.literal("")),

    email: z
      .string()
      .email("Enter a valid email")
      .optional()
      .or(z.literal("")),

    status: z
      .string()
      .min(1, "Status is required")
      .refine((val) => ALL_STATUSES.includes(val), {
        message: "Select a valid status",
      }),

    grade: z.string().min(1, "Grade is required"),

  benchStartDate: z.string().min(1, "Bench Start Date is required"),

    lwdDate: z.string().optional().or(z.literal("")),

    primarySkill: z.string().optional().or(z.literal("")),

  secondarySkill: z.string().optional(),

    skills: z.string().min(5, "Enter at least one skill"),

    opportunity: z.string().optional(),

  // Deployment
  opportunity: z.string().optional(),

  stage: z
    .enum([
      "Customer Evaluation",
      "Selected",
      "Rejected",
    ])
    .optional()
    .or(z.literal("")),

  availabilityDate: z.string(),

  trainingRequired: z
    .enum(["Yes", "No"])
    .optional()
    .or(z.literal("")),

    comments: z.string().optional(),

    location: z.string().optional().or(z.literal("")),

    releasedCustomer: z.string().optional().or(z.literal("")),
  })
  .superRefine((data, ctx) => {
    if (isRifStatus(data.status) && !data.lwdDate) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "LWD is required for RIF / RIF Initiated",
        path: ["lwdDate"],
      });
    }
  });
