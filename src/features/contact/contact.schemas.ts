import { z } from "zod";

export const createContactSchema = z.object({
  firstName: z
    .string({ error: "First name is required." })
    .trim()
    .min(1, { error: "First name is required." })
    .max(191, { error: "First name cannot exceed more than 191 characters." }),
  lastName: z
    .string({ error: "Last name is required." })
    .trim()
    .min(1, { error: "Last name is required." })
    .max(191, { error: "Last name cannot exceed more than 191 characters." }),
  email: z
    .email({ error: "Email is required." })
    .max(191, { error: "Email cannot exceed more than 191 characters." }),
  phone: z
    .string({ error: "Phone is invalid." })
    .trim()
    .min(1, { error: "Phone is invalid." })
    .max(191, { error: "Phone cannot exceed more than 191 characters." })
    .optional(),
  address: z
    .string({ error: "Address is invalid." })
    .trim()
    .min(1, { error: "Address is invalid." })
    .max(191, { error: "Phone cannot exceed more than 191 characters." })
    .optional(),
});
