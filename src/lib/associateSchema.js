import { z } from "zod";

<<<<<<< Updated upstream
export const associateSchema = z.object({
  // Identity
  empId: z.string().min(1, "Employee ID is required"),

  name: z.string().min(1, "Name is required"),

  phone: z.string().optional(),

  email: z
    .string()
    .email("Invalid email address")
    .or(z.literal("")),

  // Status
  status: z.enum([
    "Available",
    "Allocated",
    "RIF",
  ]),
=======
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
>>>>>>> Stashed changes

  benchStartDate: z.string().min(1, "Bench Start Date is required"),

<<<<<<< Updated upstream
  experience: z.string().min(1, "Experience is required"),

  primarySkill: z.string().min(1, "Primary Skill is required"),
=======
    lwdDate: z.string().optional().or(z.literal("")),

    primarySkill: z.string().optional().or(z.literal("")),
>>>>>>> Stashed changes

  secondarySkill: z.string().optional(),

<<<<<<< Updated upstream
  skills: z.string().min(1, "Skills are required"),
=======
    skills: z.string().min(5, "Enter at least one skill"),

    opportunity: z.string().optional(),
>>>>>>> Stashed changes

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

<<<<<<< Updated upstream
  comments: z.string().optional(),

  // =============================
  // Training Section
  // =============================

  trainingName: z.string().optional(),

  assignedBy: z.string().optional(),

  trainingStatus: z.enum([
    "not_started",
    "in_progress",
    "completed",
  ]),

  trainingStartDate: z.string(),

  trainingCompletionDate: z.string().optional(),

  trainingDescription: z.string().optional(),
});
=======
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
>>>>>>> Stashed changes
