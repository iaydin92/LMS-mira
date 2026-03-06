import { NextResponse } from "next/server";

import { db } from "@/lib/db";
import {
  formatZodIssues,
  getPrismaConstraintIssues,
  lessonCreateSchema,
  parseJsonBody,
} from "@/lib/admin-api";
import { requireAdminForApi } from "@/lib/api-auth";

type ModuleLessonsRouteContext = {
  params: Promise<{ moduleId: string }>;
};

export async function POST(request: Request, context: ModuleLessonsRouteContext) {
  const authResult = await requireAdminForApi();
  if ("error" in authResult) {
    return authResult.error;
  }

  const { moduleId } = await context.params;
  const moduleItem = await db.module.findUnique({ where: { id: moduleId }, select: { id: true } });
  if (!moduleItem) {
    return NextResponse.json({ error: "Module not found" }, { status: 404 });
  }

  const body = await parseJsonBody(request);
  const parsed = lessonCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload", issues: formatZodIssues(parsed.error) }, { status: 400 });
  }

  const lastLesson = await db.lesson.findFirst({
    where: { moduleId },
    orderBy: { order: "desc" },
    select: { order: true },
  });

  try {
    const lesson = await db.lesson.create({
      data: {
        moduleId,
        title: parsed.data.title,
        order: parsed.data.order ?? (lastLesson?.order ?? 0) + 1,
        durationMin: parsed.data.durationMin,
        videoUrl: parsed.data.videoUrl || null,
        videoProvider: parsed.data.videoUrl ? "EXTERNAL" : "EXTERNAL",
        videoAssetId: null,
        videoStatus: parsed.data.videoUrl ? "READY" : "MISSING",
        videoThumbnail: null,
      },
    });

    return NextResponse.json({ data: lesson }, { status: 201 });
  } catch (error) {
    const issues = getPrismaConstraintIssues(error);
    if (issues) {
      return NextResponse.json({ error: "Invalid payload", issues }, { status: 409 });
    }

    throw error;
  }
}
