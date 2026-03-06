import { z } from "zod";

export const adminRoleValues = ["ADMIN", "STUDENT"] as const;

export const userCreateSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(80, "Name is too long"),
  email: z.string().trim().email("Enter a valid email address"),
  role: z.enum(adminRoleValues).default("STUDENT"),
  isActive: z.boolean().optional().default(true),
});

export const userUpdateSchema = z
  .object({
    name: z.string().trim().min(2, "Name must be at least 2 characters").max(80, "Name is too long").optional(),
    email: z.string().trim().email("Enter a valid email address").optional(),
    role: z.enum(adminRoleValues).optional(),
    isActive: z.boolean().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field is required",
  });

export const courseCreateSchema = z.object({
  title: z.string().trim().min(3, "Title must be at least 3 characters").max(120, "Title is too long"),
  category: z.string().trim().min(2, "Category must be at least 2 characters").max(60, "Category is too long"),
  description: z
    .string()
    .trim()
    .min(10, "Description must be at least 10 characters")
    .max(500, "Description is too long"),
  image: z.string().trim().url("Enter a valid image URL"),
});

export const courseUpdateSchema = z
  .object({
    title: z.string().trim().min(3, "Title must be at least 3 characters").max(120, "Title is too long").optional(),
    category: z.string().trim().min(2, "Category must be at least 2 characters").max(60, "Category is too long").optional(),
    description: z
      .string()
      .trim()
      .min(10, "Description must be at least 10 characters")
      .max(500, "Description is too long")
      .optional(),
    image: z.string().trim().url("Enter a valid image URL").optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field is required",
  });

export const moduleCreateSchema = z.object({
  title: z.string().trim().min(2, "Module title must be at least 2 characters").max(120, "Module title is too long"),
  order: z.number().int().min(1, "Order must be at least 1").optional(),
});

export const moduleUpdateSchema = z
  .object({
    title: z.string().trim().min(2, "Module title must be at least 2 characters").max(120, "Module title is too long").optional(),
    order: z.number().int().min(1, "Order must be at least 1").optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field is required",
  });

export const lessonCreateSchema = z.object({
  title: z.string().trim().min(2, "Lesson title must be at least 2 characters").max(160, "Lesson title is too long"),
  order: z.number().int().min(1, "Order must be at least 1").optional(),
  durationMin: z.number().int().min(1, "Duration must be at least 1 minute").max(600, "Duration is too large"),
  videoUrl: z.string().trim().url("Enter a valid video URL").optional().or(z.literal("")),
});

export const lessonUpdateSchema = z
  .object({
    title: z.string().trim().min(2, "Lesson title must be at least 2 characters").max(160, "Lesson title is too long").optional(),
    order: z.number().int().min(1, "Order must be at least 1").optional(),
    durationMin: z.number().int().min(1, "Duration must be at least 1 minute").max(600, "Duration is too large").optional(),
    videoUrl: z.string().trim().url("Enter a valid video URL").optional().or(z.literal("")),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field is required",
  });

export const assignmentSchema = z.object({
  userId: z.string().min(1, "User is required"),
  courseId: z.string().min(1, "Course is required"),
});

export type AdminRole = (typeof adminRoleValues)[number];
