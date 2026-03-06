import { NextResponse } from "next/server";

import { requireStudentForApi } from "@/lib/api-auth";
import { getContinueLesson, getCourseProgress, getStudentCourse } from "@/lib/lms-data";

type CourseRouteContext = {
  params: Promise<{ courseId: string }>;
};

export async function GET(_: Request, context: CourseRouteContext) {
  const authResult = await requireStudentForApi();
  if ("error" in authResult) {
    return authResult.error;
  }

  const { courseId } = await context.params;
  const course = await getStudentCourse(authResult.userId, courseId);

  if (!course) {
    return NextResponse.json({ error: "Course not found or not assigned" }, { status: 404 });
  }

  return NextResponse.json({
    data: {
      ...course,
      progress: getCourseProgress(course),
      continueLessonId: getContinueLesson(course)?.id ?? null,
    },
  });
}
