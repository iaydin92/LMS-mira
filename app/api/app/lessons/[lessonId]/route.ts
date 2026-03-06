import { NextResponse } from "next/server";

import { requireStudentForApi } from "@/lib/api-auth";
import { getStudentLesson } from "@/lib/lms-data";

type LessonRouteContext = {
  params: Promise<{ lessonId: string }>;
};

export async function GET(_: Request, context: LessonRouteContext) {
  const authResult = await requireStudentForApi();
  if ("error" in authResult) {
    return authResult.error;
  }

  const { lessonId } = await context.params;
  const result = await getStudentLesson(authResult.userId, lessonId);

  if (!result) {
    return NextResponse.json({ error: "Lesson not found or not assigned" }, { status: 404 });
  }

  const lessonsInCourse = result.course.modules.flatMap((moduleItem) => moduleItem.lessons);
  const currentIndex = lessonsInCourse.findIndex((lesson) => lesson.id === result.lesson.id);

  return NextResponse.json({
    data: {
      course: {
        id: result.course.id,
        title: result.course.title,
      },
      module: {
        id: result.module.id,
        title: result.module.title,
      },
      lesson: result.lesson,
      nextLessonId: currentIndex >= 0 ? lessonsInCourse[currentIndex + 1]?.id ?? null : null,
      previousLessonId: currentIndex > 0 ? lessonsInCourse[currentIndex - 1]?.id ?? null : null,
    },
  });
}
