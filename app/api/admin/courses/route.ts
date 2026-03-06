import { NextResponse } from "next/server";

import { db } from "@/lib/db";
import {
  courseCreateSchema,
  formatZodIssues,
  parseJsonBody,
  serializeCourse,
} from "@/lib/admin-api";
import { requireAdminForApi } from "@/lib/api-auth";

export async function GET() {
  const authResult = await requireAdminForApi();
  if ("error" in authResult) {
    return authResult.error;
  }

  const courses = await db.course.findMany({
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
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({
    data: courses.map(serializeCourse),
  });
}

export async function POST(request: Request) {
  const authResult = await requireAdminForApi();
  if ("error" in authResult) {
    return authResult.error;
  }

  const body = await parseJsonBody(request);
  const parsed = courseCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload", issues: formatZodIssues(parsed.error) }, { status: 400 });
  }

  const course = await db.course.create({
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

  return NextResponse.json({ data: serializeCourse(course) }, { status: 201 });
}
