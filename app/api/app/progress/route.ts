import { ProgressStatus } from "@prisma/client";
import { NextResponse } from "next/server";
import { z } from "zod";

import { requireStudentForApi } from "@/lib/api-auth";
import { db } from "@/lib/db";

const progressSchema = z.object({
  lessonId: z.string().min(1),
  lastPositionSec: z.number().int().min(0).optional(),
  durationSec: z.number().int().positive().optional(),
  status: z.enum(["NOT_STARTED", "IN_PROGRESS", "COMPLETED"]).optional(),
  markCompleted: z.boolean().optional(),
});

export async function POST(request: Request) {
  const authResult = await requireStudentForApi();
  if ("error" in authResult) {
    return authResult.error;
  }

  const body = await request.json().catch(() => null);
  const parsed = progressSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const { lessonId, lastPositionSec, durationSec, status, markCompleted } = parsed.data;

  const lesson = await db.lesson.findUnique({
    where: { id: lessonId },
    include: {
      module: {
        include: {
          course: {
            include: {
              enrollments: {
                where: {
                  userId: authResult.userId,
                },
                select: {
                  id: true,
                },
              },
            },
          },
        },
      },
    },
  });

  if (!lesson) {
    return NextResponse.json({ error: "Lesson not found" }, { status: 404 });
  }

  if (lesson.module.course.enrollments.length === 0) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const existing = await db.lessonProgress.findUnique({
    where: {
      userId_lessonId: {
        userId: authResult.userId,
        lessonId,
      },
    },
  });

  const normalizedLastPosition = Math.max(lastPositionSec ?? 0, existing?.lastPositionSec ?? 0);
  const completionThresholdReached =
    typeof durationSec === "number" &&
    durationSec > 0 &&
    normalizedLastPosition / durationSec >= 0.9;

  let nextStatus = status ?? existing?.status ?? ProgressStatus.NOT_STARTED;
  if (markCompleted || status === ProgressStatus.COMPLETED || completionThresholdReached) {
    nextStatus = ProgressStatus.COMPLETED;
  } else if (
    normalizedLastPosition > 0 ||
    nextStatus === ProgressStatus.IN_PROGRESS
  ) {
    nextStatus = ProgressStatus.IN_PROGRESS;
  }

  if (existing?.status === ProgressStatus.COMPLETED) {
    nextStatus = ProgressStatus.COMPLETED;
  }

  const progress = await db.lessonProgress.upsert({
    where: {
      userId_lessonId: {
        userId: authResult.userId,
        lessonId,
      },
    },
    create: {
      userId: authResult.userId,
      lessonId,
      status: nextStatus,
      lastPositionSec: normalizedLastPosition,
      completedAt: nextStatus === ProgressStatus.COMPLETED ? new Date() : null,
    },
    update: {
      status: nextStatus,
      lastPositionSec: normalizedLastPosition,
      completedAt:
        nextStatus === ProgressStatus.COMPLETED ? existing?.completedAt ?? new Date() : null,
    },
  });

  return NextResponse.json({
    data: {
      id: progress.id,
      lessonId: progress.lessonId,
      status: progress.status,
      lastPositionSec: progress.lastPositionSec,
      completedAt: progress.completedAt,
      updatedAt: progress.updatedAt,
    },
  });
}
