import { NextResponse } from "next/server";

import { db } from "@/lib/db";
import {
  formatZodIssues,
  getPrismaConstraintIssues,
  lessonUpdateSchema,
  parseJsonBody,
} from "@/lib/admin-api";
import { requireAdminForApi } from "@/lib/api-auth";

type LessonRouteContext = {
  params: Promise<{ lessonId: string }>;
};

export async function PATCH(request: Request, context: LessonRouteContext) {
  const authResult = await requireAdminForApi();
  if ("error" in authResult) {
    return authResult.error;
  }

  const { lessonId } = await context.params;
  const body = await parseJsonBody(request);
  const parsed = lessonUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload", issues: formatZodIssues(parsed.error) }, { status: 400 });
  }

  const existingLesson = await db.lesson.findUnique({ where: { id: lessonId }, select: { id: true } });
  if (!existingLesson) {
    return NextResponse.json({ error: "Lesson not found" }, { status: 404 });
  }

  try {
    const normalizedVideoUrl =
      typeof parsed.data.videoUrl === "string" ? parsed.data.videoUrl.trim() || null : undefined;

    const lesson = await db.lesson.update({
      where: { id: lessonId },
      data: {
        title: parsed.data.title,
        order: parsed.data.order,
        durationMin: parsed.data.durationMin,
        videoUrl: normalizedVideoUrl,
        ...(typeof normalizedVideoUrl !== "undefined"
          ? {
              videoProvider: normalizedVideoUrl ? "EXTERNAL" : "EXTERNAL",
              videoAssetId: null,
              videoStatus: normalizedVideoUrl ? "READY" : "MISSING",
              videoThumbnail: null,
            }
          : {}),
      },
    });

    return NextResponse.json({ data: lesson });
  } catch (error) {
    const issues = getPrismaConstraintIssues(error);
    if (issues) {
      return NextResponse.json({ error: "Invalid payload", issues }, { status: 409 });
    }

    throw error;
  }
}

export async function DELETE(_: Request, context: LessonRouteContext) {
  const authResult = await requireAdminForApi();
  if ("error" in authResult) {
    return authResult.error;
  }

  const { lessonId } = await context.params;
  const existingLesson = await db.lesson.findUnique({ where: { id: lessonId }, select: { id: true } });
  if (!existingLesson) {
    return NextResponse.json({ error: "Lesson not found" }, { status: 404 });
  }

  await db.lesson.delete({ where: { id: lessonId } });
  return NextResponse.json({ success: true });
}
