import Link from "next/link";
import { ArrowRight, BookOpen, CirclePlay, Layers3, Users } from "lucide-react";
import { Role } from "@prisma/client";

import { StateScreen } from "@/components/lms/state-screen";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { db } from "@/lib/db";
import { parseUiState } from "@/lib/ui-state";

type AdminPageProps = {
  searchParams: Promise<{ state?: string | string[] }>;
};

function statLabel(value: number, suffix: string) {
  return `${value} ${suffix}`;
}

export default async function AdminDashboardPage({ searchParams }: AdminPageProps) {
  const params = await searchParams;
  const state = parseUiState(params.state);

  if (state !== "default") {
    return <StateScreen state={state} title="Admin Dashboard State" />;
  }

  const [
    totalUsers,
    activeUsers,
    totalStudents,
    totalCourses,
    totalModules,
    totalLessons,
    totalEnrollments,
    completedProgress,
    inProgressProgress,
    recentUsers,
    courses,
  ] = await Promise.all([
    db.user.count(),
    db.user.count({ where: { isActive: true } }),
    db.user.count({ where: { role: Role.STUDENT } }),
    db.course.count(),
    db.module.count(),
    db.lesson.count(),
    db.enrollment.count(),
    db.lessonProgress.count({ where: { status: "COMPLETED" } }),
    db.lessonProgress.count({ where: { status: "IN_PROGRESS" } }),
    db.user.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
        createdAt: true,
      },
    }),
    db.course.findMany({
      include: {
        _count: {
          select: {
            enrollments: true,
            modules: true,
          },
        },
        modules: {
          include: {
            _count: {
              select: {
                lessons: true,
              },
            },
          },
        },
      },
    }),
  ]);

  const topCourses = courses
    .map((course) => ({
      id: course.id,
      title: course.title,
      category: course.category,
      enrollments: course._count.enrollments,
      modules: course._count.modules,
      lessons: course.modules.reduce((sum, moduleItem) => sum + moduleItem._count.lessons, 0),
    }))
    .sort((a, b) => b.enrollments - a.enrollments || b.lessons - a.lessons)
    .slice(0, 4);

  const completionRate = totalLessons === 0 ? 0 : Math.round((completedProgress / totalLessons) * 100);
  const averageLessonsPerCourse = totalCourses === 0 ? 0 : (totalLessons / totalCourses).toFixed(1);
  const averageEnrollmentsPerCourse = totalCourses === 0 ? 0 : (totalEnrollments / totalCourses).toFixed(1);

  return (
    <div className="space-y-5">
      <div className="grid gap-4 xl:grid-cols-[1.4fr_1fr]">
        <Card className="overflow-hidden border-0 bg-[radial-gradient(circle_at_top_left,_rgba(124,58,237,0.22),_transparent_42%),linear-gradient(135deg,#0f172a,#1e293b_50%,#111827)] text-white shadow-xl">
          <CardHeader className="space-y-3 pb-2">
            <Badge className="w-fit bg-white/15 text-white hover:bg-white/15">Operational Overview</Badge>
            <CardTitle className="font-display text-3xl">Admin control center</CardTitle>
            <p className="max-w-2xl text-sm leading-6 text-slate-200">
              Real-time visibility for users, content volume, enrollments and lesson progress across the platform.
            </p>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-3">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <p className="text-sm text-slate-300">Platform users</p>
              <p className="mt-2 font-display text-4xl font-semibold">{totalUsers}</p>
              <p className="mt-2 text-xs text-slate-300">{statLabel(totalStudents, "students")} and {statLabel(totalUsers - totalStudents, "admins")}</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <p className="text-sm text-slate-300">Content footprint</p>
              <p className="mt-2 font-display text-4xl font-semibold">{totalLessons}</p>
              <p className="mt-2 text-xs text-slate-300">{statLabel(totalModules, "modules")} across {statLabel(totalCourses, "courses")}</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <p className="text-sm text-slate-300">Learning momentum</p>
              <p className="mt-2 font-display text-4xl font-semibold">{completionRate}%</p>
              <p className="mt-2 text-xs text-slate-300">{statLabel(completedProgress, "completed progress records")}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-2xl text-slate-800">Quick actions</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3">
            <Button asChild className="justify-between">
              <Link href="/admin/users">
                Manage users <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild variant="secondary" className="justify-between">
              <Link href="/admin/courses">
                Manage courses <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild variant="outline" className="justify-between">
              <Link href="/admin/courses/course-1/content">
                Edit featured content <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <div className="rounded-2xl border border-dashed border-slate-200 p-4 text-sm text-slate-600">
              Average lessons per course: <span className="font-semibold text-slate-900">{averageLessonsPerCourse}</span>
              <br />
              Average enrollments per course: <span className="font-semibold text-slate-900">{averageEnrollmentsPerCourse}</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-base text-slate-600">Active users</CardTitle>
          </CardHeader>
          <CardContent className="flex items-center justify-between">
            <p className="font-display text-4xl font-semibold text-slate-800">{activeUsers}</p>
            <Users className="h-7 w-7 text-primary" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base text-slate-600">Courses</CardTitle>
          </CardHeader>
          <CardContent className="flex items-center justify-between">
            <p className="font-display text-4xl font-semibold text-slate-800">{totalCourses}</p>
            <BookOpen className="h-7 w-7 text-amber-500" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base text-slate-600">Modules</CardTitle>
          </CardHeader>
          <CardContent className="flex items-center justify-between">
            <p className="font-display text-4xl font-semibold text-slate-800">{totalModules}</p>
            <Layers3 className="h-7 w-7 text-violet-600" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base text-slate-600">Active lesson progress</CardTitle>
          </CardHeader>
          <CardContent className="flex items-center justify-between">
            <p className="font-display text-4xl font-semibold text-slate-800">{inProgressProgress}</p>
            <CirclePlay className="h-7 w-7 text-sky-600" />
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1fr_1.1fr]">
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl text-slate-800">Recent users</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {recentUsers.map((user) => (
              <div key={user.id} className="flex items-center justify-between rounded-2xl border border-slate-200 p-4">
                <div>
                  <p className="font-medium text-slate-900">{user.name}</p>
                  <p className="text-sm text-slate-500">{user.email}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={user.role === Role.ADMIN ? "default" : "secondary"}>{user.role}</Badge>
                  <Badge className={user.isActive ? "bg-emerald-100 text-emerald-700" : "bg-slate-200 text-slate-700"}>
                    {user.isActive ? "Active" : "Passive"}
                  </Badge>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-2xl text-slate-800">Top assigned courses</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {topCourses.map((course) => (
              <div key={course.id} className="rounded-2xl border border-slate-200 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-medium text-slate-900">{course.title}</p>
                    <p className="mt-1 text-sm text-slate-500">{course.category}</p>
                  </div>
                  <Badge variant="secondary">{course.enrollments} enrollments</Badge>
                </div>
                <div className="mt-3 grid gap-2 text-sm text-slate-600 md:grid-cols-3">
                  <p>{course.modules} modules</p>
                  <p>{course.lessons} lessons</p>
                  <Link className="font-medium text-primary hover:underline" href={`/admin/courses/${course.id}/content`}>
                    Open content
                  </Link>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl text-slate-800">Progress signals</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 text-sm text-slate-600">
            <div className="flex items-center justify-between rounded-2xl border border-slate-200 p-4">
              <span>Completed lesson progress</span>
              <span className="font-semibold text-slate-900">{completedProgress}</span>
            </div>
            <div className="flex items-center justify-between rounded-2xl border border-slate-200 p-4">
              <span>In-progress lesson sessions</span>
              <span className="font-semibold text-slate-900">{inProgressProgress}</span>
            </div>
            <div className="flex items-center justify-between rounded-2xl border border-slate-200 p-4">
              <span>Total enrollments</span>
              <span className="font-semibold text-slate-900">{totalEnrollments}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-2xl text-slate-800">Current scope snapshot</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 text-sm text-slate-600">
            <p>Student pages: /app, /app/course/[courseId], /app/lesson/[lessonId]</p>
            <p>Admin pages: /admin, /admin/users, /admin/courses, /admin/courses/[courseId]/content</p>
            <p>State testing: ?state=loading|empty|error|403|404</p>
            <p>Authentication: NextAuth credentials with role-based middleware</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
