import Link from "next/link";
import { ArrowRight, CheckCircle2, Circle, CircleDashed } from "lucide-react";

import { StateScreen } from "@/components/lms/state-screen";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { auth } from "@/auth";
import { getContinueLesson, getCourseProgress, getStudentCourse } from "@/lib/lms-data";
import { parseUiState } from "@/lib/ui-state";

type CoursePageProps = {
  params: Promise<{ courseId: string }>;
  searchParams: Promise<{ state?: string | string[] }>;
};

function statusBadge(status: "NOT_STARTED" | "IN_PROGRESS" | "COMPLETED") {
  if (status === "COMPLETED") {
    return (
      <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100">
        <CheckCircle2 className="mr-1 h-3.5 w-3.5" /> Completed
      </Badge>
    );
  }
  if (status === "IN_PROGRESS") {
    return (
      <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-100">
        <CircleDashed className="mr-1 h-3.5 w-3.5" /> In Progress
      </Badge>
    );
  }
  return (
    <Badge variant="secondary">
      <Circle className="mr-1 h-3.5 w-3.5" /> Not Started
    </Badge>
  );
}

export default async function CourseDetailPage({ params, searchParams }: CoursePageProps) {
  const [{ courseId }, query, session] = await Promise.all([params, searchParams, auth()]);
  const forcedState = parseUiState(query.state);

  if (forcedState !== "default") {
    return <StateScreen state={forcedState} title="Course Detail State" />;
  }

  if (!session?.user?.id) {
    return <StateScreen state="403" title="Session not available" />;
  }

  const course = await getStudentCourse(session.user.id, courseId);
  if (!course) {
    return <StateScreen state="404" title="Course not found" />;
  }

  const progress = getCourseProgress(course);
  const continueLesson = getContinueLesson(course);

  return (
    <div className="space-y-5">
      <Card>
        <CardContent className="space-y-4 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-muted-foreground text-sm">Course overview</p>
              <h1 className="font-display text-3xl font-semibold text-slate-800">{course.title}</h1>
            </div>
            <Badge variant="secondary">{course.category}</Badge>
          </div>
          <p className="text-muted-foreground max-w-3xl">{course.description}</p>
          <div className="space-y-2">
            <div className="text-muted-foreground flex justify-between text-sm">
              <span>Progress</span>
              <span>{progress.percent}%</span>
            </div>
            <Progress value={progress.percent} />
          </div>
          <div className="flex flex-wrap gap-2">
            {continueLesson && (
              <Button asChild>
                <Link href={`/app/lesson/${continueLesson.id}`}>
                  Devam Et <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            )}
            <Button asChild variant="secondary">
              <Link href="/app">Tum kurslar</Link>
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4">
        {course.modules
          .sort((a, b) => a.order - b.order)
          .map((module) => (
            <Card key={module.id}>
              <CardHeader>
                <CardTitle className="text-xl text-slate-800">{module.order}. {module.title}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {module.lessons.map((lesson, index) => (
                  <div
                    key={lesson.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3"
                  >
                    <div>
                      <p className="font-medium text-slate-800">{index + 1}. {lesson.title}</p>
                      <p className="text-muted-foreground text-sm">{lesson.durationMin} min video lesson</p>
                    </div>
                    <div className="flex items-center gap-2">
                      {statusBadge(lesson.status)}
                      <Button asChild size="sm" variant="outline">
                        <Link href={`/app/lesson/${lesson.id}`}>Open</Link>
                      </Button>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          ))}
      </div>
    </div>
  );
}
