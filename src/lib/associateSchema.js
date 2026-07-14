import { z } from "zod";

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

  benchStartDate: z.string().min(1, "Bench Start Date is required"),

  experience: z.string().min(1, "Experience is required"),

  primarySkill: z.string().min(1, "Primary Skill is required"),

  secondarySkill: z.string().optional(),

  skills: z.string().min(1, "Skills are required"),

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