import { Role } from "@prisma/client";
import { NextResponse } from "next/server";

import { db } from "@/lib/db";
import { assignmentSchema, formatZodIssues, parseJsonBody } from "@/lib/admin-api";
import { requireAdminForApi } from "@/lib/api-auth";

export async function POST(request: Request) {
  const authResult = await requireAdminForApi();
  if ("error" in authResult) {
    return authResult.error;
  }

  const body = await parseJsonBody(request);
  const parsed = assignmentSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload", issues: formatZodIssues(parsed.error) }, { status: 400 });
  }

  const [user, course] = await Promise.all([
    db.user.findUnique({ where: { id: parsed.data.userId } }),
    db.course.findUnique({ where: { id: parsed.data.courseId } }),
  ]);

  if (!user || !course) {
    return NextResponse.json({ error: "User or course not found" }, { status: 404 });
  }

  if (user.role !== Role.STUDENT) {
    return NextResponse.json({ error: "Only students can be assigned to courses" }, { status: 400 });
  }

  const enrollment = await db.enrollment.upsert({
    where: {
      userId_courseId: {
        userId: parsed.data.userId,
        courseId: parsed.data.courseId,
      },
    },
    update: {},
    create: {
      userId: parsed.data.userId,
      courseId: parsed.data.courseId,
    },
  });

  return NextResponse.json({ data: enrollment }, { status: 201 });
}

export async function DELETE(request: Request) {
  const authResult = await requireAdminForApi();
  if ("error" in authResult) {
    return authResult.error;
  }

  const body = await parseJsonBody(request);
  const parsed = assignmentSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload", issues: formatZodIssues(parsed.error) }, { status: 400 });
  }

  const enrollment = await db.enrollment.findUnique({
    where: {
      userId_courseId: {
        userId: parsed.data.userId,
        courseId: parsed.data.courseId,
      },
    },
  });

  if (!enrollment) {
    return NextResponse.json({ error: "Assignment not found" }, { status: 404 });
  }

  await db.enrollment.delete({
    where: {
      userId_courseId: {
        userId: parsed.data.userId,
        courseId: parsed.data.courseId,
      },
    },
  });

  return NextResponse.json({ success: true });
}
