import Link from "next/link";

import { AdminUsersPanel } from "@/components/lms/admin-client";
import { StateScreen } from "@/components/lms/state-screen";
import { Button } from "@/components/ui/button";
import { getAllUsers } from "@/lib/lms-data";
import { parseUiState } from "@/lib/ui-state";

type UsersPageProps = {
  searchParams: Promise<{ state?: string | string[] }>;
};

export default async function AdminUsersPage({ searchParams }: UsersPageProps) {
  const params = await searchParams;
  const state = parseUiState(params.state);

  if (state !== "default") {
    return <StateScreen state={state} title="Admin Users State" />;
  }

  const users = await getAllUsers();

  return (
    <div className="space-y-5">
      <AdminUsersPanel users={users} />

      <div className="flex justify-start">
        <Button asChild variant="outline">
          <Link href="/admin">Back to dashboard</Link>
        </Button>
      </div>
    </div>
  );
}
