import { NextResponse } from "next/server";

import { db } from "@/lib/db";
import {
  formatZodIssues,
  getPrismaConstraintIssues,
  moduleUpdateSchema,
  parseJsonBody,
} from "@/lib/admin-api";
import { requireAdminForApi } from "@/lib/api-auth";

type ModuleRouteContext = {
  params: Promise<{ moduleId: string }>;
};

export async function PATCH(request: Request, context: ModuleRouteContext) {
  const authResult = await requireAdminForApi();
  if ("error" in authResult) {
    return authResult.error;
  }

  const { moduleId } = await context.params;
  const body = await parseJsonBody(request);
  const parsed = moduleUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload", issues: formatZodIssues(parsed.error) }, { status: 400 });
  }

  const existingModule = await db.module.findUnique({
    where: { id: moduleId },
    include: {
      lessons: {
        orderBy: { order: "asc" },
      },
    },
  });

  if (!existingModule) {
    return NextResponse.json({ error: "Module not found" }, { status: 404 });
  }

  try {
    const moduleItem = await db.module.update({
      where: { id: moduleId },
      data: parsed.data,
      include: {
        lessons: {
          orderBy: { order: "asc" },
        },
      },
    });

    return NextResponse.json({
      data: {
        id: moduleItem.id,
        title: moduleItem.title,
        order: moduleItem.order,
        lessons: moduleItem.lessons,
      },
    });
  } catch (error) {
    const issues = getPrismaConstraintIssues(error);
    if (issues) {
      return NextResponse.json({ error: "Invalid payload", issues }, { status: 409 });
    }

    throw error;
  }
}

export async function DELETE(_: Request, context: ModuleRouteContext) {
  const authResult = await requireAdminForApi();
  if ("error" in authResult) {
    return authResult.error;
  }

  const { moduleId } = await context.params;
  const existingModule = await db.module.findUnique({ where: { id: moduleId }, select: { id: true } });
  if (!existingModule) {
    return NextResponse.json({ error: "Module not found" }, { status: 404 });
  }

  await db.module.delete({ where: { id: moduleId } });
  return NextResponse.json({ success: true });
}
