import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { LessonExperience } from "@/components/lms/lesson-experience";
import { StateScreen } from "@/components/lms/state-screen";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { auth } from "@/auth";
import { getCourseProgress, getStudentLesson } from "@/lib/lms-data";
import { parseUiState } from "@/lib/ui-state";

type LessonPageProps = {
  params: Promise<{ lessonId: string }>;
  searchParams: Promise<{ state?: string | string[] }>;
};

export default async function LessonPage({ params, searchParams }: LessonPageProps) {
  const [{ lessonId }, query, session] = await Promise.all([params, searchParams, auth()]);
  const forcedState = parseUiState(query.state);

  if (forcedState !== "default") {
    return <StateScreen state={forcedState} title="Lesson Player State" />;
  }

  if (!session?.user?.id) {
    return <StateScreen state="403" title="Session not available" />;
  }

  const result = await getStudentLesson(session.user.id, lessonId);
  if (!result) {
    return <StateScreen state="404" title="Lesson not found" />;
  }

  const { lesson, module, course } = result;
  const courseProgress = getCourseProgress(course);

  return (
    <div className="space-y-5">
      <Button asChild variant="ghost" className="w-fit">
        <Link href={`/app/course/${course.id}`}>
          <ArrowLeft className="h-4 w-4" /> Back to course
        </Link>
      </Button>

      <Card>
        <CardHeader className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary">{course.category}</Badge>
            <Badge variant="outline">{module.title}</Badge>
          </div>
          <CardTitle className="font-display text-3xl text-slate-800">{lesson.title}</CardTitle>
        </CardHeader>

        <CardContent className="space-y-5">
          <LessonExperience
            lessonId={lesson.id}
            lessonTitle={lesson.title}
            durationMin={lesson.durationMin}
            videoUrl={lesson.videoUrl}
            videoProvider={lesson.videoProvider}
            initialLastPositionSec={lesson.lastPositionSec}
            initialStatus={lesson.status}
            courseProgressPercent={courseProgress.percent}
          />
        </CardContent>
      </Card>
    </div>
  );
}
