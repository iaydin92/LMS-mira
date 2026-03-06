import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { AdminUserDetailPanel } from "@/components/lms/admin-client";
import { StateScreen } from "@/components/lms/state-screen";
import { Button } from "@/components/ui/button";
import { getAllCourses, getUserById } from "@/lib/lms-data";
import { parseUiState } from "@/lib/ui-state";

type UserDetailProps = {
  params: Promise<{ userId: string }>;
  searchParams: Promise<{ state?: string | string[] }>;
};

export default async function UserDetailPage({ params, searchParams }: UserDetailProps) {
  const [{ userId }, query] = await Promise.all([params, searchParams]);
  const forcedState = parseUiState(query.state);

  if (forcedState !== "default") {
    return <StateScreen state={forcedState} title="Admin User Detail State" />;
  }

  const [user, courses] = await Promise.all([getUserById(userId), getAllCourses()]);
  if (!user) {
    return <StateScreen state="404" title="User not found" />;
  }

  return (
    <div className="space-y-5">
      <Button asChild variant="ghost" className="w-fit">
        <Link href="/admin/users">
          <ArrowLeft className="h-4 w-4" /> Back to users
        </Link>
      </Button>

      <AdminUserDetailPanel
        user={user}
        courses={courses.map((course) => ({
          id: course.id,
          title: course.title,
          category: course.category,
        }))}
      />
    </div>
  );
}
