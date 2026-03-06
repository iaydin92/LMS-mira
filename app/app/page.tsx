import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Clock3 } from "lucide-react";

import { StateScreen } from "@/components/lms/state-screen";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { auth } from "@/auth";
import { getContinueLesson, getCourseProgress, getStudentCourses } from "@/lib/lms-data";
import { parseUiState } from "@/lib/ui-state";

type AppPageProps = {
  searchParams: Promise<{ state?: string | string[] }>;
};

export default async function StudentDashboardPage({ searchParams }: AppPageProps) {
  const [params, session] = await Promise.all([searchParams, auth()]);
  const state = parseUiState(params.state);

  if (state !== "default") {
    return <StateScreen state={state} title="Student Dashboard State" />;
  }

  if (!session?.user?.id) {
    return <StateScreen state="403" title="Session not available" />;
  }

  const courses = await getStudentCourses(session.user.id);
  if (courses.length === 0) {
    return <StateScreen state="empty" title="No assigned course" />;
  }

  const primaryContinueCourse = courses.find((course) => getContinueLesson(course)) ?? courses[0];

  return (
    <div className="space-y-5">
      <Card className="bg-gradient-to-r from-[#e5f0ff] via-[#eef5ff] to-white">
        <CardContent className="flex flex-wrap items-center justify-between gap-4 p-6">
          <div className="space-y-2">
            <p className="text-muted-foreground text-sm">Welcome back, {session.user.name}</p>
            <h1 className="font-display text-3xl font-semibold text-slate-800">Continue your learning journey</h1>
          </div>
          <Button asChild>
            <Link href={`/app/course/${primaryContinueCourse.id}`}>
              Open active course <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
        {courses.map((course) => {
          const progress = getCourseProgress(course);
          const continueLesson = getContinueLesson(course);

          return (
            <Card key={course.id} className="overflow-hidden py-0">
              <Image
                src={course.image}
                alt={course.title}
                width={1200}
                height={640}
                className="h-40 w-full object-cover"
              />
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-3">
                  <CardTitle className="text-xl leading-tight text-slate-800">{course.title}</CardTitle>
                  <Badge variant="secondary">{course.category}</Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-muted-foreground text-sm">{course.description}</p>
                <div className="space-y-2">
                  <div className="text-muted-foreground flex items-center justify-between text-sm">
                    <span>Progress</span>
                    <span>{progress.completedLessons}/{progress.totalLessons} lessons</span>
                  </div>
                  <Progress value={progress.percent} />
                </div>
                <div className="text-muted-foreground flex items-center gap-2 text-sm">
                  <Clock3 className="h-4 w-4" />
                  Continue from: {continueLesson?.title ?? "No lesson"}
                </div>
                <div className="flex gap-2">
                  <Button asChild className="flex-1">
                    <Link href={`/app/course/${course.id}`}>Open course</Link>
                  </Button>
                  {continueLesson && (
                    <Button asChild variant="secondary" className="flex-1">
                      <Link href={`/app/lesson/${continueLesson.id}`}>Devam Et</Link>
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
