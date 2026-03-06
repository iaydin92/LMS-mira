import { NextResponse } from "next/server";

import { db } from "@/lib/db";
import {
  formatZodIssues,
  getPrismaConstraintIssues,
  moduleCreateSchema,
  parseJsonBody,
} from "@/lib/admin-api";
import { requireAdminForApi } from "@/lib/api-auth";

type CourseModulesRouteContext = {
  params: Promise<{ courseId: string }>;
};

export async function POST(request: Request, context: CourseModulesRouteContext) {
  const authResult = await requireAdminForApi();
  if ("error" in authResult) {
    return authResult.error;
  }

  const { courseId } = await context.params;
  const course = await db.course.findUnique({ where: { id: courseId }, select: { id: true } });
  if (!course) {
    return NextResponse.json({ error: "Course not found" }, { status: 404 });
  }

  const body = await parseJsonBody(request);
  const parsed = moduleCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload", issues: formatZodIssues(parsed.error) }, { status: 400 });
  }

  const lastModule = await db.module.findFirst({
    where: { courseId },
    orderBy: { order: "desc" },
    select: { order: true },
  });

  try {
    const moduleItem = await db.module.create({
      data: {
        courseId,
        title: parsed.data.title,
        order: parsed.data.order ?? (lastModule?.order ?? 0) + 1,
      },
      include: {
        lessons: {
          orderBy: { order: "asc" },
        },
      },
    });

    return NextResponse.json(
      {
        data: {
          id: moduleItem.id,
          title: moduleItem.title,
          order: moduleItem.order,
          lessons: moduleItem.lessons,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    const issues = getPrismaConstraintIssues(error);
    if (issues) {
      return NextResponse.json({ error: "Invalid payload", issues }, { status: 409 });
    }

    throw error;
  }
}
