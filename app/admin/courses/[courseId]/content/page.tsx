import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { AdminCourseContentManager } from "@/components/lms/admin-client";
import { StateScreen } from "@/components/lms/state-screen";
import { Button } from "@/components/ui/button";
import { getCourseById } from "@/lib/lms-data";
import { parseUiState } from "@/lib/ui-state";

type CourseContentProps = {
  params: Promise<{ courseId: string }>;
  searchParams: Promise<{ state?: string | string[] }>;
};

export default async function CourseContentPage({ params, searchParams }: CourseContentProps) {
  const [{ courseId }, query] = await Promise.all([params, searchParams]);
  const forcedState = parseUiState(query.state);

  if (forcedState !== "default") {
    return <StateScreen state={forcedState} title="Admin Content State" />;
  }

  const course = await getCourseById(courseId);
  if (!course) {
    return <StateScreen state="404" title="Course content not found" />;
  }

  return (
    <div className="space-y-5">
      <Button asChild variant="ghost" className="w-fit">
        <Link href={`/admin/courses/${course.id}`}>
          <ArrowLeft className="h-4 w-4" /> Back to course edit
        </Link>
      </Button>

      <AdminCourseContentManager course={course} />
    </div>
  );
}
