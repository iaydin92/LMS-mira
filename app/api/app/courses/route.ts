import { NextResponse } from "next/server";

import { requireStudentForApi } from "@/lib/api-auth";
import { getContinueLesson, getCourseProgress, getStudentCourses } from "@/lib/lms-data";

export async function GET() {
  const authResult = await requireStudentForApi();
  if ("error" in authResult) {
    return authResult.error;
  }

  const courses = await getStudentCourses(authResult.userId);

  return NextResponse.json({
    data: courses.map((course) => {
      const progress = getCourseProgress(course);
      const continueLesson = getContinueLesson(course);

      return {
        id: course.id,
        title: course.title,
        category: course.category,
        description: course.description,
        image: course.image,
        progress,
        continueLessonId: continueLesson?.id ?? null,
      };
    }),
  });
}
