import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { AdminCourseEditForm } from "@/components/lms/admin-client";
import { StateScreen } from "@/components/lms/state-screen";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getCourseById } from "@/lib/lms-data";
import { parseUiState } from "@/lib/ui-state";

type CourseEditProps = {
  params: Promise<{ courseId: string }>;
  searchParams: Promise<{ state?: string | string[] }>;
};

export default async function CourseEditPage({ params, searchParams }: CourseEditProps) {
  const [{ courseId }, query] = await Promise.all([params, searchParams]);
  const forcedState = parseUiState(query.state);

  if (forcedState !== "default") {
    return <StateScreen state={forcedState} title="Admin Course Edit State" />;
  }

  const course = await getCourseById(courseId);
  if (!course) {
    return <StateScreen state="404" title="Course not found" />;
  }

  return (
    <div className="space-y-5">
      <Button asChild variant="ghost" className="w-fit">
        <Link href="/admin/courses">
          <ArrowLeft className="h-4 w-4" /> Back to courses
        </Link>
      </Button>

      <Card>
        <AdminCourseEditForm course={course} />
      </Card>
    </div>
  );
}
