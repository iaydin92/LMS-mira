import { NextResponse } from "next/server";

import { db } from "@/lib/db";
import {
  courseUpdateSchema,
  formatZodIssues,
  parseJsonBody,
  serializeCourse,
} from "@/lib/admin-api";
import { requireAdminForApi } from "@/lib/api-auth";

type CourseRouteContext = {
  params: Promise<{ courseId: string }>;
};

export async function GET(_: Request, context: CourseRouteContext) {
  const authResult = await requireAdminForApi();
  if ("error" in authResult) {
    return authResult.error;
  }

  const { courseId } = await context.params;
  const course = await db.course.findUnique({
    where: { id: courseId },
    include: {
      enrollments: {
        select: { userId: true },
      },
      modules: {
        include: {
          lessons: {
            orderBy: { order: "asc" },
          },
        },
        orderBy: { order: "asc" },
      },
    },
  });

  if (!course) {
    return NextResponse.json({ error: "Course not found" }, { status: 404 });
  }

  return NextResponse.json({ data: serializeCourse(course) });
}

export async function PATCH(request: Request, context: CourseRouteContext) {
  const authResult = await requireAdminForApi();
  if ("error" in authResult) {
    return authResult.error;
  }

  const { courseId } = await context.params;
  const body = await parseJsonBody(request);
  const parsed = courseUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload", issues: formatZodIssues(parsed.error) }, { status: 400 });
  }

  const existingCourse = await db.course.findUnique({
    where: { id: courseId },
    select: { id: true },
  });
  if (!existingCourse) {
    return NextResponse.json({ error: "Course not found" }, { status: 404 });
  }

  const course = await db.course.update({
    where: { id: courseId },
    data: parsed.data,
    include: {
      enrollments: {
        select: { userId: true },
      },
      modules: {
        include: {
          lessons: {
            orderBy: { order: "asc" },
          },
        },
        orderBy: { order: "asc" },
      },
    },
  });

  return NextResponse.json({ data: serializeCourse(course) });
}

export async function DELETE(_: Request, context: CourseRouteContext) {
  const authResult = await requireAdminForApi();
  if ("error" in authResult) {
    return authResult.error;
  }

  const { courseId } = await context.params;
  const existingCourse = await db.course.findUnique({
    where: { id: courseId },
    select: { id: true },
  });
  if (!existingCourse) {
    return NextResponse.json({ error: "Course not found" }, { status: 404 });
  }

  await db.course.delete({ where: { id: courseId } });
  return NextResponse.json({ success: true });
}
