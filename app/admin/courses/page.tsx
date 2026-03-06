import Link from "next/link";

import { AdminCoursesPanel } from "@/components/lms/admin-client";
import { StateScreen } from "@/components/lms/state-screen";
import { Button } from "@/components/ui/button";
import { getAllCourses } from "@/lib/lms-data";
import { parseUiState } from "@/lib/ui-state";

type CoursesPageProps = {
  searchParams: Promise<{ state?: string | string[] }>;
};

export default async function AdminCoursesPage({ searchParams }: CoursesPageProps) {
  const params = await searchParams;
  const state = parseUiState(params.state);

  if (state !== "default") {
    return <StateScreen state={state} title="Admin Courses State" />;
  }

  const courses = await getAllCourses();

  return (
    <div className="space-y-5">
      <AdminCoursesPanel courses={courses} />

      <div className="flex justify-start">
        <Button asChild variant="outline">
          <Link href="/admin">Back to dashboard</Link>
        </Button>
      </div>
    </div>
  );
}
