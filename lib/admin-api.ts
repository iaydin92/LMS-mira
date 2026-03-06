import argon2 from "argon2";
import { randomBytes } from "node:crypto";
import { Prisma } from "@prisma/client";
import { z } from "zod";

export {
  assignmentSchema,
  courseCreateSchema,
  courseUpdateSchema,
  lessonCreateSchema,
  lessonUpdateSchema,
  moduleCreateSchema,
  moduleUpdateSchema,
  userCreateSchema,
  userUpdateSchema,
} from "@/lib/admin-schemas";

export type ValidationIssues = {
  fieldErrors: Record<string, string[] | undefined>;
  formErrors: string[];
};

export function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

export function generateTemporaryPassword() {
  return `AEC-${randomBytes(4).toString("hex")}`;
}

export async function hashPassword(password: string) {
  return argon2.hash(password);
}

export function formatZodIssues(error: z.ZodError): ValidationIssues {
  return error.flatten();
}

export function makeFieldIssues(field: string, message: string): ValidationIssues {
  return {
    fieldErrors: {
      [field]: [message],
    },
    formErrors: [],
  };
}

export function makeFormIssues(message: string): ValidationIssues {
  return {
    fieldErrors: {},
    formErrors: [message],
  };
}

export function getPrismaConstraintIssues(error: unknown): ValidationIssues | null {
  if (!(error instanceof Prisma.PrismaClientKnownRequestError)) {
    return null;
  }

  if (error.code !== "P2002") {
    return null;
  }

  const target = Array.isArray(error.meta?.target)
    ? error.meta?.target.map(String)
    : typeof error.meta?.target === "string"
      ? [String(error.meta.target)]
      : [];

  if (target.includes("email")) {
    return makeFieldIssues("email", "Email already exists");
  }

  if (target.includes("order")) {
    return makeFieldIssues("order", "Order must be unique within the same parent");
  }

  return makeFormIssues("A record with the same value already exists.");
}

export function serializeUser(
  user: {
    id: string;
    name: string;
    email: string;
    role: "ADMIN" | "STUDENT";
    isActive: boolean;
    enrollments?: Array<{ courseId: string }>;
    createdAt?: Date;
    updatedAt?: Date;
  },
) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    isActive: user.isActive,
    assignedCourseIds: user.enrollments?.map((item) => item.courseId) ?? [],
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

export function serializeCourse(
  course: {
    id: string;
    title: string;
    category: string;
    description: string;
    image: string;
    modules?: Array<{
      id: string;
      title: string;
      order: number;
      lessons?: Array<{
        id: string;
        title: string;
        order: number;
        durationMin: number;
        videoUrl: string | null;
        videoProvider?: "EXTERNAL" | "BUNNY";
        videoAssetId?: string | null;
        videoStatus?: string | null;
        videoThumbnail?: string | null;
      }>;
    }>;
    enrollments?: Array<{ userId: string }>;
    createdAt?: Date;
    updatedAt?: Date;
  },
) {
  const modules = course.modules ?? [];
  const lessons = modules.flatMap((moduleItem) => moduleItem.lessons ?? []);

  return {
    id: course.id,
    title: course.title,
    category: course.category,
    description: course.description,
    image: course.image,
    moduleCount: modules.length,
    lessonCount: lessons.length,
    enrollmentCount: course.enrollments?.length ?? 0,
    modules: modules.map((moduleItem) => ({
      id: moduleItem.id,
      title: moduleItem.title,
      order: moduleItem.order,
      lessons: (moduleItem.lessons ?? []).map((lesson) => ({
        id: lesson.id,
        title: lesson.title,
        order: lesson.order,
        durationMin: lesson.durationMin,
        videoUrl: lesson.videoUrl,
        videoProvider: lesson.videoProvider ?? "EXTERNAL",
        videoAssetId: lesson.videoAssetId ?? null,
        videoStatus: lesson.videoStatus ?? null,
        videoThumbnail: lesson.videoThumbnail ?? null,
      })),
    })),
    createdAt: course.createdAt,
    updatedAt: course.updatedAt,
  };
}

export async function parseJsonBody(request: Request) {
  return request.json().catch(() => null);
}
