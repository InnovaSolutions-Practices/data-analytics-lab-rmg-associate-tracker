import { z } from "zod";

export const associateSchema = z.object({
    empId: z
        .string()
        .min(1, "Employee ID is required"),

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

    status: z.string().min(1, "Status is required"),

    benchStartDate: z.string().min(1, "Bench Start Date is required"),

    experience: z.coerce
        .number()
        .min(0, "Experience cannot be negative")
        .max(40, "Experience cannot exceed 40 years"),

    primarySkill: z
        .string()
        .min(1, "Primary Skill is required"),

    secondarySkill: z.string().optional(),

    skills: z
        .string()
        .min(5, "Enter at least one skill"),
    opportunity: z.string().optional(),

    stage: z.string().optional(),

    availabilityDate: z.string().optional(),

    trainingRequired: z.boolean(),

    trainingDetails: z.string().optional(),

    comments: z.string().optional(),
});