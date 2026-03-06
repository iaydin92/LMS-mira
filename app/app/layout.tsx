import Image from "next/image";
import Link from "next/link";
import { BookOpen, PlaySquare, UserCircle2 } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export default function StudentLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100/60">
      <div className="mx-auto grid w-full max-w-7xl gap-4 px-4 py-4 md:grid-cols-[260px_1fr] md:px-6 md:py-6">
        <aside className="border-border/70 sticky top-6 hidden h-[calc(100vh-3rem)] rounded-2xl border bg-white p-5 shadow-sm md:block">
          <div className="mb-8 flex items-center gap-3">
            <Image src="/aec-akademi-mark.svg" alt="AEC Akademi" width={40} height={40} className="h-10 w-10" />
            <div>
              <p className="font-display text-lg font-semibold">AEC Akademi</p>
              <p className="text-muted-foreground text-xs">Student Panel</p>
            </div>
          </div>

          <nav className="space-y-2 text-sm">
            <Link className="hover:bg-secondary flex items-center gap-3 rounded-lg px-3 py-2" href="/app">
              <BookOpen className="h-4 w-4" />
              Courses
            </Link>
            <Link
              className="hover:bg-secondary flex items-center gap-3 rounded-lg px-3 py-2"
              href="/app/course/course-1"
            >
              <PlaySquare className="h-4 w-4" />
              Course Detail
            </Link>
            <Link
              className="hover:bg-secondary flex items-center gap-3 rounded-lg px-3 py-2"
              href="/app/lesson/lesson-2"
            >
              <UserCircle2 className="h-4 w-4" />
              Current Lesson
            </Link>
          </nav>

          <div className="mt-10 rounded-xl bg-slate-50 p-4">
            <p className="text-sm font-medium">State shortcuts</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button asChild variant="outline" size="sm">
                <Link href="/app?state=loading">loading</Link>
              </Button>
              <Button asChild variant="outline" size="sm">
                <Link href="/app?state=empty">empty</Link>
              </Button>
              <Button asChild variant="outline" size="sm">
                <Link href="/app?state=error">error</Link>
              </Button>
            </div>
          </div>
        </aside>

        <div className="space-y-4">
          <header className="border-border/70 sticky top-4 z-10 rounded-2xl border bg-white/95 px-4 py-3 shadow-sm backdrop-blur">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="font-display text-xl font-semibold text-slate-800">Student Workspace</p>
                <p className="text-muted-foreground text-sm">Assigned courses, lesson progress, continue learning</p>
              </div>
              <Badge variant="secondary">Live Prisma Data</Badge>
            </div>
          </header>
          {children}
        </div>
      </div>
    </div>
  );
}
