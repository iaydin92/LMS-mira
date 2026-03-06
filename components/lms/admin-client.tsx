"use client";

import { startTransition, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, RotateCcw, Save, ShieldCheck, Trash2, UserPlus } from "lucide-react";

import { LessonVideoUpload } from "@/components/lms/lesson-video-upload";
import { useToast } from "@/components/providers/toast-provider";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  courseCreateSchema,
  lessonCreateSchema,
  moduleCreateSchema,
  userCreateSchema,
} from "@/lib/admin-schemas";
import { cn } from "@/lib/utils";

type AdminUserView = {
  id: string;
  name: string;
  email: string;
  role: "ADMIN" | "STUDENT";
  isActive: boolean;
  assignedCourseIds: string[];
};

type AdminLessonView = {
  id: string;
  title: string;
  order: number;
  durationMin: number;
  videoUrl: string | null;
  videoProvider?: "EXTERNAL" | "BUNNY";
  videoAssetId?: string | null;
  videoStatus?: string | null;
  videoThumbnail?: string | null;
  status?: string;
};

type AdminModuleView = {
  id: string;
  title: string;
  order: number;
  lessons: AdminLessonView[];
};

type AdminCourseView = {
  id: string;
  title: string;
  category: string;
  description: string;
  image: string;
  modules: AdminModuleView[];
  moduleCount?: number;
  lessonCount?: number;
  enrollmentCount?: number;
};

type CourseOption = {
  id: string;
  title: string;
  category: string;
};

type Feedback = {
  type: "success" | "error";
  text: string;
};

type FieldErrors = Record<string, string[]>;

type ConfirmState = {
  title: string;
  description: string;
  confirmText: string;
  variant?: "default" | "destructive";
  action: () => Promise<void>;
};

type ModuleFormState = {
  title: string;
  order: string;
};

type LessonFormState = {
  title: string;
  order: string;
  durationMin: string;
  videoUrl: string;
};

class ApiError extends Error {
  status: number;
  issues: FieldErrors;

  constructor(message: string, status: number, issues: FieldErrors = {}) {
    super(message);
    this.status = status;
    this.issues = issues;
  }
}

function normalizeIssues(raw: unknown): FieldErrors {
  if (!raw || typeof raw !== "object") {
    return {};
  }

  const next: FieldErrors = {};
  const data = raw as {
    fieldErrors?: Record<string, string[] | undefined>;
    formErrors?: string[];
  };

  if (data.fieldErrors) {
    for (const [key, value] of Object.entries(data.fieldErrors)) {
      if (Array.isArray(value) && value.length > 0) {
        next[key] = value.filter(Boolean);
      }
    }
  }

  if (Array.isArray(data.formErrors) && data.formErrors.length > 0) {
    next.root = data.formErrors.filter(Boolean);
  }

  return next;
}

function flattenZodErrors(
  flattened: {
    fieldErrors: Record<string, string[] | undefined>;
    formErrors: string[];
  },
): FieldErrors {
  return normalizeIssues(flattened);
}

function firstError(errors: FieldErrors, key: string) {
  return errors[key]?.[0];
}

async function apiRequest<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new ApiError(payload.error ?? "Request failed", response.status, normalizeIssues(payload.issues));
  }

  return payload as T;
}

function FeedbackBanner({ feedback }: { feedback: Feedback | null }) {
  if (!feedback) return null;

  return (
    <Alert className={feedback.type === "error" ? "border-red-200 bg-red-50 text-red-700" : "border-emerald-200 bg-emerald-50 text-emerald-700"}>
      <AlertTitle>{feedback.type === "error" ? "Error" : "Success"}</AlertTitle>
      <AlertDescription>{feedback.text}</AlertDescription>
    </Alert>
  );
}

function FieldErrorText({ message }: { message?: string }) {
  if (!message) {
    return null;
  }

  return <p className="text-xs font-medium text-red-600">{message}</p>;
}

function PendingButton({
  pending,
  children,
  ...props
}: React.ComponentProps<typeof Button> & { pending?: boolean }) {
  return (
    <Button {...props} disabled={props.disabled || pending}>
      {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
      {children}
    </Button>
  );
}

function inputClass(hasError?: boolean) {
  return cn(hasError ? "border-red-300 focus-visible:ring-red-200" : "");
}

function textareaClass(hasError?: boolean) {
  return cn(
    "border-input min-h-24 rounded-md border bg-white px-3 py-2 text-sm outline-none transition focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50",
    hasError ? "border-red-300 focus-visible:ring-red-200" : "",
  );
}

function extractErrorMessage(error: unknown, fallback: string) {
  if (error instanceof ApiError) {
    return firstError(error.issues, "root") ?? error.message;
  }

  return error instanceof Error ? error.message : fallback;
}

function buildModulePayload(values: ModuleFormState) {
  return {
    title: values.title,
    order: values.order ? Number(values.order) : undefined,
  };
}

function buildLessonPayload(values: LessonFormState) {
  return {
    title: values.title,
    order: values.order ? Number(values.order) : undefined,
    durationMin: values.durationMin ? Number(values.durationMin) : Number.NaN,
    videoUrl: values.videoUrl,
  };
}

export function AdminUsersPanel({ users }: { users: AdminUserView[] }) {
  const router = useRouter();
  const { toast } = useToast();
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [pendingUserId, setPendingUserId] = useState<string | null>(null);
  const [createPending, setCreatePending] = useState(false);
  const [confirmState, setConfirmState] = useState<ConfirmState | null>(null);
  const [confirmPending, setConfirmPending] = useState(false);
  const [formErrors, setFormErrors] = useState<FieldErrors>({});
  const [form, setForm] = useState({
    name: "",
    email: "",
    role: "STUDENT" as "ADMIN" | "STUDENT",
    isActive: true,
  });

  function refreshView() {
    startTransition(() => router.refresh());
  }

  async function handleCreateUser(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFeedback(null);

    const parsed = userCreateSchema.safeParse(form);
    if (!parsed.success) {
      setFormErrors(flattenZodErrors(parsed.error.flatten()));
      return;
    }

    setCreatePending(true);
    setFormErrors({});

    try {
      const result = await apiRequest<{ temporaryPassword: string }>("/api/admin/users", {
        method: "POST",
        body: JSON.stringify(parsed.data),
      });
      setForm({ name: "", email: "", role: "STUDENT", isActive: true });
      toast({
        variant: "success",
        title: "User created",
        description: `Temporary password: ${result.temporaryPassword}`,
      });
      refreshView();
    } catch (error) {
      if (error instanceof ApiError) {
        setFormErrors(error.issues);
      }
      setFeedback({ type: "error", text: extractErrorMessage(error, "Create failed") });
    } finally {
      setCreatePending(false);
    }
  }

  function openConfirm(state: ConfirmState) {
    setConfirmState(state);
  }

  async function runConfirmedAction() {
    if (!confirmState) {
      return;
    }

    setConfirmPending(true);
    setFeedback(null);

    try {
      await confirmState.action();
      toast({ variant: "success", title: "Action completed", description: confirmState.confirmText });
      setConfirmState(null);
      refreshView();
    } catch (error) {
      setFeedback({ type: "error", text: extractErrorMessage(error, "Action failed") });
    } finally {
      setConfirmPending(false);
      setPendingUserId(null);
    }
  }

  async function resetPassword(user: AdminUserView) {
    setPendingUserId(user.id);
    setFeedback(null);
    try {
      const result = await apiRequest<{ temporaryPassword: string }>(`/api/admin/users/${user.id}/reset-password`, {
        method: "POST",
      });
      toast({
        variant: "success",
        title: "Password reset",
        description: `${user.name}: ${result.temporaryPassword}`,
      });
    } catch (error) {
      setFeedback({ type: "error", text: extractErrorMessage(error, "Reset failed") });
    } finally {
      setPendingUserId(null);
    }
  }

  return (
    <div className="space-y-5">
      <FeedbackBanner feedback={feedback} />

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-4">
          <div>
            <CardTitle className="text-2xl text-slate-800">Users</CardTitle>
            <p className="text-muted-foreground text-sm">Create, activate, assign and inspect users</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={() => refreshView()}>
              <RotateCcw className="h-4 w-4" /> Refresh
            </Button>
          </div>
        </CardHeader>
        <CardContent className="grid gap-6">
          <form className="grid gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 md:grid-cols-4" onSubmit={handleCreateUser}>
            <div className="grid gap-2">
              <Label htmlFor="user-name">Name</Label>
              <Input
                id="user-name"
                value={form.name}
                className={inputClass(!!firstError(formErrors, "name"))}
                onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
                placeholder="Jane Doe"
                required
              />
              <FieldErrorText message={firstError(formErrors, "name")} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="user-email">Email</Label>
              <Input
                id="user-email"
                type="email"
                value={form.email}
                className={inputClass(!!firstError(formErrors, "email"))}
                onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
                placeholder="jane@example.com"
                required
              />
              <FieldErrorText message={firstError(formErrors, "email")} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="user-role">Role</Label>
              <select
                id="user-role"
                className={cn("border-input rounded-md border bg-white px-3 py-2 text-sm", firstError(formErrors, "role") ? "border-red-300" : "")}
                value={form.role}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    role: event.target.value as "ADMIN" | "STUDENT",
                  }))
                }
              >
                <option value="STUDENT">STUDENT</option>
                <option value="ADMIN">ADMIN</option>
              </select>
              <FieldErrorText message={firstError(formErrors, "role")} />
            </div>
            <div className="flex items-end gap-3">
              <label className="flex items-center gap-2 text-sm text-slate-600">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(event) => setForm((current) => ({ ...current, isActive: event.target.checked }))}
                />
                Active
              </label>
              <PendingButton type="submit" pending={createPending} className="ml-auto">
                <UserPlus className="h-4 w-4" /> Add user
              </PendingButton>
            </div>
            <div className="md:col-span-4">
              <FieldErrorText message={firstError(formErrors, "root")} />
            </div>
          </form>

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Assignments</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map((user) => (
                <TableRow key={user.id}>
                  <TableCell className="font-medium text-slate-800">{user.name}</TableCell>
                  <TableCell>{user.email}</TableCell>
                  <TableCell>
                    <Badge variant={user.role === "ADMIN" ? "default" : "secondary"}>{user.role}</Badge>
                  </TableCell>
                  <TableCell>
                    <Badge
                      className={
                        user.isActive
                          ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-100"
                          : "bg-slate-200 text-slate-600 hover:bg-slate-200"
                      }
                    >
                      {user.isActive ? "Active" : "Passive"}
                    </Badge>
                  </TableCell>
                  <TableCell>{user.assignedCourseIds.length} courses</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button asChild size="sm" variant="outline">
                        <Link href={`/admin/users/${user.id}`}>Detail</Link>
                      </Button>
                      <PendingButton
                        type="button"
                        size="sm"
                        variant="secondary"
                        pending={pendingUserId === user.id}
                        onClick={() => resetPassword(user)}
                      >
                        Reset
                      </PendingButton>
                      <PendingButton
                        type="button"
                        size="sm"
                        variant="outline"
                        pending={pendingUserId === user.id}
                        onClick={() => {
                          setPendingUserId(user.id);
                          openConfirm({
                            title: user.isActive ? "Deactivate user?" : "Activate user?",
                            description: user.isActive
                              ? `${user.name} will lose access until you activate the account again.`
                              : `${user.name} will be able to sign in and access assigned courses again.`,
                            confirmText: user.isActive ? "Deactivate user" : "Activate user",
                            variant: user.isActive ? "destructive" : "default",
                            action: async () => {
                              await apiRequest(`/api/admin/users/${user.id}`, {
                                method: "PATCH",
                                body: JSON.stringify({ isActive: !user.isActive }),
                              });
                            },
                          });
                        }}
                      >
                        {user.isActive ? "Deactivate" : "Activate"}
                      </PendingButton>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <ConfirmDialog
        open={!!confirmState}
        title={confirmState?.title ?? "Confirm action"}
        description={confirmState?.description ?? ""}
        confirmText={confirmState?.confirmText}
        variant={confirmState?.variant}
        pending={confirmPending}
        onConfirm={runConfirmedAction}
        onOpenChange={(open) => {
          if (!open) {
            setConfirmState(null);
            setPendingUserId(null);
          }
        }}
      />
    </div>
  );
}

export function AdminUserDetailPanel({
  user,
  courses,
}: {
  user: AdminUserView;
  courses: CourseOption[];
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [pending, setPending] = useState(false);
  const [confirmState, setConfirmState] = useState<ConfirmState | null>(null);
  const [confirmPending, setConfirmPending] = useState(false);
  const [profileErrors, setProfileErrors] = useState<FieldErrors>({});
  const [assignmentError, setAssignmentError] = useState<string | null>(null);
  const [profileForm, setProfileForm] = useState({
    name: user.name,
    email: user.email,
    role: user.role,
  });
  const [courseId, setCourseId] = useState<string>("");

  useEffect(() => {
    setProfileForm({ name: user.name, email: user.email, role: user.role });
  }, [user.email, user.name, user.role]);

  const assignedCourses = useMemo(
    () => courses.filter((course) => user.assignedCourseIds.includes(course.id)),
    [courses, user.assignedCourseIds],
  );

  const availableCourses = useMemo(
    () => courses.filter((course) => !user.assignedCourseIds.includes(course.id)),
    [courses, user.assignedCourseIds],
  );

  useEffect(() => {
    setCourseId((current) => {
      if (availableCourses.some((course) => course.id === current)) {
        return current;
      }
      return availableCourses[0]?.id ?? "";
    });
  }, [availableCourses]);

  function refreshView() {
    startTransition(() => router.refresh());
  }

  async function saveProfile(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFeedback(null);

    const parsed = userCreateSchema.safeParse({
      ...profileForm,
      isActive: user.isActive,
    });

    if (!parsed.success) {
      setProfileErrors(flattenZodErrors(parsed.error.flatten()));
      return;
    }

    setPending(true);
    setProfileErrors({});

    try {
      await apiRequest(`/api/admin/users/${user.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          name: parsed.data.name,
          email: parsed.data.email,
          role: parsed.data.role,
        }),
      });
      toast({ variant: "success", title: "User updated", description: `${parsed.data.name} saved successfully.` });
      refreshView();
    } catch (error) {
      if (error instanceof ApiError) {
        setProfileErrors(error.issues);
      }
      setFeedback({ type: "error", text: extractErrorMessage(error, "Update failed") });
    } finally {
      setPending(false);
    }
  }

  async function runAssignment(task: () => Promise<void>, successText: string) {
    setPending(true);
    setAssignmentError(null);
    setFeedback(null);

    try {
      await task();
      toast({ variant: "success", title: "Assignment updated", description: successText });
      refreshView();
    } catch (error) {
      setAssignmentError(extractErrorMessage(error, "Assignment failed"));
    } finally {
      setPending(false);
    }
  }

  async function runConfirmedAction() {
    if (!confirmState) {
      return;
    }

    setConfirmPending(true);
    setFeedback(null);

    try {
      await confirmState.action();
      toast({ variant: "success", title: "Action completed", description: confirmState.confirmText });
      setConfirmState(null);
      refreshView();
    } catch (error) {
      setFeedback({ type: "error", text: extractErrorMessage(error, "Action failed") });
    } finally {
      setConfirmPending(false);
    }
  }

  return (
    <div className="space-y-5">
      <FeedbackBanner feedback={feedback} />

      <Card>
        <CardHeader className="space-y-2">
          <CardTitle className="font-display text-3xl text-slate-800">{user.name}</CardTitle>
          <p className="text-muted-foreground">{user.email}</p>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex flex-wrap gap-2">
            <Badge variant={user.role === "ADMIN" ? "default" : "secondary"}>{user.role}</Badge>
            <Badge
              className={
                user.isActive
                  ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-100"
                  : "bg-slate-200 text-slate-700 hover:bg-slate-200"
              }
            >
              {user.isActive ? "Active" : "Passive"}
            </Badge>
          </div>

          <form className="grid gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-4 md:grid-cols-2" onSubmit={saveProfile}>
            <div className="grid gap-2">
              <Label htmlFor="detail-name">Name</Label>
              <Input
                id="detail-name"
                value={profileForm.name}
                className={inputClass(!!firstError(profileErrors, "name"))}
                onChange={(event) => setProfileForm((current) => ({ ...current, name: event.target.value }))}
              />
              <FieldErrorText message={firstError(profileErrors, "name")} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="detail-email">Email</Label>
              <Input
                id="detail-email"
                type="email"
                value={profileForm.email}
                className={inputClass(!!firstError(profileErrors, "email"))}
                onChange={(event) => setProfileForm((current) => ({ ...current, email: event.target.value }))}
              />
              <FieldErrorText message={firstError(profileErrors, "email")} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="detail-role">Role</Label>
              <select
                id="detail-role"
                className={cn("border-input rounded-md border bg-white px-3 py-2 text-sm", firstError(profileErrors, "role") ? "border-red-300" : "")}
                value={profileForm.role}
                onChange={(event) => setProfileForm((current) => ({ ...current, role: event.target.value as "ADMIN" | "STUDENT" }))}
              >
                <option value="STUDENT">STUDENT</option>
                <option value="ADMIN">ADMIN</option>
              </select>
              <FieldErrorText message={firstError(profileErrors, "role")} />
            </div>
            <div className="flex items-end justify-end gap-2">
              <PendingButton type="submit" pending={pending}>
                <Save className="h-4 w-4" /> Save user
              </PendingButton>
            </div>
            <div className="md:col-span-2">
              <FieldErrorText message={firstError(profileErrors, "root")} />
            </div>
          </form>

          <div className="flex flex-wrap gap-2">
            <PendingButton
              type="button"
              pending={pending}
              variant="secondary"
              onClick={async () => {
                setPending(true);
                setFeedback(null);
                try {
                  const result = await apiRequest<{ temporaryPassword: string }>(
                    `/api/admin/users/${user.id}/reset-password`,
                    { method: "POST" },
                  );
                  toast({
                    variant: "success",
                    title: "Password reset",
                    description: `Temporary password: ${result.temporaryPassword}`,
                  });
                } catch (error) {
                  setFeedback({ type: "error", text: extractErrorMessage(error, "Reset failed") });
                } finally {
                  setPending(false);
                }
              }}
            >
              <RotateCcw className="h-4 w-4" /> Reset password
            </PendingButton>
            <PendingButton
              type="button"
              pending={pending}
              variant="outline"
              onClick={() =>
                setConfirmState({
                  title: user.isActive ? "Deactivate user?" : "Activate user?",
                  description: user.isActive
                    ? `${user.name} will lose access until the account is activated again.`
                    : `${user.name} will regain access to the student experience.`,
                  confirmText: user.isActive ? "Deactivate user" : "Activate user",
                  variant: user.isActive ? "destructive" : "default",
                  action: async () => {
                    await apiRequest(`/api/admin/users/${user.id}`, {
                      method: "PATCH",
                      body: JSON.stringify({ isActive: !user.isActive }),
                    });
                  },
                })
              }
            >
              {user.isActive ? "Deactivate" : "Activate"}
            </PendingButton>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-2xl text-slate-800">Assigned Courses</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3">
          {assignedCourses.length === 0 && (
            <p className="text-muted-foreground rounded-lg border border-dashed p-4 text-sm">No assigned course.</p>
          )}
          {assignedCourses.map((course) => (
            <div
              key={course.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4"
            >
              <div>
                <p className="font-medium text-slate-800">{course.title}</p>
                <p className="text-muted-foreground text-sm">{course.category}</p>
              </div>
              <div className="flex gap-2">
                <PendingButton
                  type="button"
                  size="sm"
                  variant="secondary"
                  pending={pending}
                  onClick={() =>
                    setConfirmState({
                      title: "Remove course assignment?",
                      description: `${user.name} will lose direct access to ${course.title}.`,
                      confirmText: "Remove assignment",
                      variant: "destructive",
                      action: async () => {
                        await apiRequest("/api/admin/assignments", {
                          method: "DELETE",
                          body: JSON.stringify({ userId: user.id, courseId: course.id }),
                        });
                      },
                    })
                  }
                >
                  Remove
                </PendingButton>
                <Button asChild size="sm" variant="outline">
                  <Link href={`/admin/courses/${course.id}`}>Open course</Link>
                </Button>
              </div>
            </div>
          ))}

          <div className="grid gap-3 rounded-xl border border-slate-200 p-4 md:grid-cols-[1fr_auto]">
            <div className="grid gap-2">
              <Label htmlFor="assignment-course">Assign course</Label>
              <select
                id="assignment-course"
                className={cn("border-input rounded-md border bg-white px-3 py-2 text-sm", assignmentError ? "border-red-300" : "")}
                value={courseId}
                onChange={(event) => setCourseId(event.target.value)}
              >
                {availableCourses.length === 0 && <option value="">No available course</option>}
                {availableCourses.map((course) => (
                  <option key={course.id} value={course.id}>
                    {course.title}
                  </option>
                ))}
              </select>
              <FieldErrorText message={assignmentError ?? undefined} />
            </div>
            <div className="flex items-end">
              <PendingButton
                type="button"
                className="w-full md:w-auto"
                pending={pending}
                disabled={!courseId || availableCourses.length === 0}
                onClick={() =>
                  runAssignment(
                    async () => {
                      await apiRequest("/api/admin/assignments", {
                        method: "POST",
                        body: JSON.stringify({ userId: user.id, courseId }),
                      });
                    },
                    "Course assigned successfully.",
                  )
                }
              >
                <ShieldCheck className="h-4 w-4" /> Assign
              </PendingButton>
            </div>
          </div>
        </CardContent>
      </Card>

      <ConfirmDialog
        open={!!confirmState}
        title={confirmState?.title ?? "Confirm action"}
        description={confirmState?.description ?? ""}
        confirmText={confirmState?.confirmText}
        variant={confirmState?.variant}
        pending={confirmPending}
        onConfirm={runConfirmedAction}
        onOpenChange={(open) => {
          if (!open) {
            setConfirmState(null);
          }
        }}
      />
    </div>
  );
}

export function AdminCoursesPanel({ courses }: { courses: AdminCourseView[] }) {
  const router = useRouter();
  const { toast } = useToast();
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [createPending, setCreatePending] = useState(false);
  const [confirmState, setConfirmState] = useState<ConfirmState | null>(null);
  const [confirmPending, setConfirmPending] = useState(false);
  const [formErrors, setFormErrors] = useState<FieldErrors>({});
  const [form, setForm] = useState({
    title: "",
    category: "",
    description: "",
    image: "https://images.pexels.com/photos/834892/pexels-photo-834892.jpeg?auto=compress&cs=tinysrgb&w=1400",
  });

  function refreshView() {
    startTransition(() => router.refresh());
  }

  async function createCourse(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFeedback(null);

    const parsed = courseCreateSchema.safeParse(form);
    if (!parsed.success) {
      setFormErrors(flattenZodErrors(parsed.error.flatten()));
      return;
    }

    setCreatePending(true);
    setFormErrors({});

    try {
      await apiRequest("/api/admin/courses", {
        method: "POST",
        body: JSON.stringify(parsed.data),
      });
      setForm({
        title: "",
        category: "",
        description: "",
        image: "https://images.pexels.com/photos/834892/pexels-photo-834892.jpeg?auto=compress&cs=tinysrgb&w=1400",
      });
      toast({ variant: "success", title: "Course created", description: "The new course is now available in admin." });
      refreshView();
    } catch (error) {
      if (error instanceof ApiError) {
        setFormErrors(error.issues);
      }
      setFeedback({ type: "error", text: extractErrorMessage(error, "Create failed") });
    } finally {
      setCreatePending(false);
    }
  }

  async function runConfirmedAction() {
    if (!confirmState) {
      return;
    }

    setConfirmPending(true);
    setFeedback(null);

    try {
      await confirmState.action();
      toast({ variant: "success", title: "Action completed", description: confirmState.confirmText });
      setConfirmState(null);
      refreshView();
    } catch (error) {
      setFeedback({ type: "error", text: extractErrorMessage(error, "Delete failed") });
    } finally {
      setConfirmPending(false);
      setPendingId(null);
    }
  }

  return (
    <div className="space-y-5">
      <FeedbackBanner feedback={feedback} />

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-4">
          <div>
            <CardTitle className="text-2xl text-slate-800">Courses</CardTitle>
            <p className="text-muted-foreground text-sm">Manage course, module and lesson structures</p>
          </div>
          <Button variant="secondary" onClick={() => refreshView()}>
            Refresh
          </Button>
        </CardHeader>
        <CardContent className="grid gap-6">
          <form className="grid gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 md:grid-cols-2" onSubmit={createCourse}>
            <div className="grid gap-2">
              <Label htmlFor="course-title">Title</Label>
              <Input
                id="course-title"
                value={form.title}
                className={inputClass(!!firstError(formErrors, "title"))}
                onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))}
                required
              />
              <FieldErrorText message={firstError(formErrors, "title")} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="course-category">Category</Label>
              <Input
                id="course-category"
                value={form.category}
                className={inputClass(!!firstError(formErrors, "category"))}
                onChange={(event) => setForm((current) => ({ ...current, category: event.target.value }))}
                required
              />
              <FieldErrorText message={firstError(formErrors, "category")} />
            </div>
            <div className="grid gap-2 md:col-span-2">
              <Label htmlFor="course-description">Description</Label>
              <textarea
                id="course-description"
                className={textareaClass(!!firstError(formErrors, "description"))}
                value={form.description}
                onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))}
                required
              />
              <FieldErrorText message={firstError(formErrors, "description")} />
            </div>
            <div className="grid gap-2 md:col-span-2">
              <Label htmlFor="course-image">Image URL</Label>
              <Input
                id="course-image"
                value={form.image}
                className={inputClass(!!firstError(formErrors, "image"))}
                onChange={(event) => setForm((current) => ({ ...current, image: event.target.value }))}
                required
              />
              <FieldErrorText message={firstError(formErrors, "image")} />
            </div>
            <div className="md:col-span-2 flex items-center justify-between gap-3">
              <FieldErrorText message={firstError(formErrors, "root")} />
              <PendingButton type="submit" pending={createPending}>
                <UserPlus className="h-4 w-4" /> Add course
              </PendingButton>
            </div>
          </form>

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Modules</TableHead>
                <TableHead>Lessons</TableHead>
                <TableHead>Enrollments</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {courses.map((course) => (
                <TableRow key={course.id}>
                  <TableCell className="font-medium text-slate-800">{course.title}</TableCell>
                  <TableCell>
                    <Badge variant="secondary">{course.category}</Badge>
                  </TableCell>
                  <TableCell>{course.moduleCount ?? course.modules.length}</TableCell>
                  <TableCell>{course.lessonCount ?? course.modules.flatMap((moduleItem) => moduleItem.lessons).length}</TableCell>
                  <TableCell>{course.enrollmentCount ?? 0}</TableCell>
                  <TableCell className="text-right">
                    <div className="inline-flex gap-2">
                      <Button asChild size="sm" variant="outline">
                        <Link href={`/admin/courses/${course.id}`}>Edit</Link>
                      </Button>
                      <Button asChild size="sm" variant="secondary">
                        <Link href={`/admin/courses/${course.id}/content`}>Content</Link>
                      </Button>
                      <PendingButton
                        type="button"
                        size="sm"
                        variant="outline"
                        pending={pendingId === course.id}
                        onClick={() => {
                          setPendingId(course.id);
                          setConfirmState({
                            title: "Delete course?",
                            description: `${course.title} and all nested modules, lessons and enrollments will be removed.`,
                            confirmText: "Delete course",
                            variant: "destructive",
                            action: async () => {
                              await apiRequest(`/api/admin/courses/${course.id}`, { method: "DELETE" });
                            },
                          });
                        }}
                      >
                        <Trash2 className="h-4 w-4" /> Delete
                      </PendingButton>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <ConfirmDialog
        open={!!confirmState}
        title={confirmState?.title ?? "Confirm action"}
        description={confirmState?.description ?? ""}
        confirmText={confirmState?.confirmText}
        variant={confirmState?.variant}
        pending={confirmPending}
        onConfirm={runConfirmedAction}
        onOpenChange={(open) => {
          if (!open) {
            setConfirmState(null);
            setPendingId(null);
          }
        }}
      />
    </div>
  );
}

export function AdminCourseEditForm({ course }: { course: AdminCourseView }) {
  const router = useRouter();
  const { toast } = useToast();
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [pending, setPending] = useState(false);
  const [formErrors, setFormErrors] = useState<FieldErrors>({});
  const [form, setForm] = useState({
    title: course.title,
    category: course.category,
    description: course.description,
    image: course.image,
  });

  useEffect(() => {
    setForm({
      title: course.title,
      category: course.category,
      description: course.description,
      image: course.image,
    });
  }, [course.category, course.description, course.image, course.title]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFeedback(null);

    const parsed = courseCreateSchema.safeParse(form);
    if (!parsed.success) {
      setFormErrors(flattenZodErrors(parsed.error.flatten()));
      return;
    }

    setPending(true);
    setFormErrors({});

    try {
      await apiRequest(`/api/admin/courses/${course.id}`, {
        method: "PATCH",
        body: JSON.stringify(parsed.data),
      });
      toast({ variant: "success", title: "Course updated", description: "Core course fields saved." });
      startTransition(() => router.refresh());
    } catch (error) {
      if (error instanceof ApiError) {
        setFormErrors(error.issues);
      }
      setFeedback({ type: "error", text: extractErrorMessage(error, "Update failed") });
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="space-y-5">
      <FeedbackBanner feedback={feedback} />
      <Card>
        <CardHeader className="space-y-3">
          <div className="flex items-center gap-2">
            <CardTitle className="font-display text-3xl text-slate-800">Course Edit</CardTitle>
            <Badge variant="secondary">{course.category}</Badge>
          </div>
          <p className="text-muted-foreground">Update core course fields before content management.</p>
        </CardHeader>
        <CardContent>
          <form className="grid gap-4" onSubmit={handleSubmit}>
            <div className="grid gap-2">
              <Label htmlFor="title">Course title</Label>
              <Input
                id="title"
                value={form.title}
                className={inputClass(!!firstError(formErrors, "title"))}
                onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))}
              />
              <FieldErrorText message={firstError(formErrors, "title")} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="category">Category</Label>
              <Input
                id="category"
                value={form.category}
                className={inputClass(!!firstError(formErrors, "category"))}
                onChange={(event) => setForm((current) => ({ ...current, category: event.target.value }))}
              />
              <FieldErrorText message={firstError(formErrors, "category")} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="description">Description</Label>
              <textarea
                id="description"
                className={textareaClass(!!firstError(formErrors, "description"))}
                value={form.description}
                onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))}
              />
              <FieldErrorText message={firstError(formErrors, "description")} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="image">Image URL</Label>
              <Input
                id="image"
                value={form.image}
                className={inputClass(!!firstError(formErrors, "image"))}
                onChange={(event) => setForm((current) => ({ ...current, image: event.target.value }))}
              />
              <FieldErrorText message={firstError(formErrors, "image")} />
            </div>
            <FieldErrorText message={firstError(formErrors, "root")} />
            <div className="flex flex-wrap gap-2">
              <PendingButton type="submit" pending={pending}>
                <Save className="h-4 w-4" /> Save changes
              </PendingButton>
              <Button asChild variant="secondary">
                <Link href={`/admin/courses/${course.id}/content`}>Open content page</Link>
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

export function AdminCourseContentManager({ course }: { course: AdminCourseView }) {
  const router = useRouter();
  const { toast } = useToast();
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [pendingKey, setPendingKey] = useState<string | null>(null);
  const [confirmState, setConfirmState] = useState<ConfirmState | null>(null);
  const [confirmPending, setConfirmPending] = useState(false);
  const [moduleForm, setModuleForm] = useState<ModuleFormState>({ title: "", order: "" });
  const [moduleFormErrors, setModuleFormErrors] = useState<FieldErrors>({});
  const [moduleForms, setModuleForms] = useState<Record<string, ModuleFormState>>({});
  const [moduleErrors, setModuleErrors] = useState<Record<string, FieldErrors>>({});
  const [lessonForms, setLessonForms] = useState<Record<string, LessonFormState>>({});
  const [lessonErrors, setLessonErrors] = useState<Record<string, FieldErrors>>({});

  useEffect(() => {
    setModuleForms(
      course.modules.reduce<Record<string, ModuleFormState>>((acc, moduleItem) => {
        acc[moduleItem.id] = {
          title: moduleItem.title,
          order: String(moduleItem.order),
        };
        return acc;
      }, {}),
    );

    setLessonForms(
      course.modules.reduce<Record<string, LessonFormState>>((acc, moduleItem) => {
        moduleItem.lessons.forEach((lesson) => {
          acc[lesson.id] = {
            title: lesson.title,
            order: String(lesson.order),
            durationMin: String(lesson.durationMin),
            videoUrl: lesson.videoUrl ?? "",
          };
        });
        acc[`new-${moduleItem.id}`] = {
          title: "",
          order: "",
          durationMin: "",
          videoUrl: "",
        };
        return acc;
      }, {}),
    );

    setModuleErrors({});
    setLessonErrors({});
    setModuleFormErrors({});
  }, [course]);

  function refreshView() {
    startTransition(() => router.refresh());
  }

  function setModuleField(moduleId: string, patch: Partial<ModuleFormState>) {
    setModuleForms((current) => ({
      ...current,
      [moduleId]: {
        ...(current[moduleId] ?? { title: "", order: "" }),
        ...patch,
      },
    }));
  }

  function setLessonField(lessonId: string, patch: Partial<LessonFormState>) {
    setLessonForms((current) => ({
      ...current,
      [lessonId]: {
        ...(current[lessonId] ?? { title: "", order: "", durationMin: "", videoUrl: "" }),
        ...patch,
      },
    }));
  }

  async function runAction(key: string, task: () => Promise<void>, successTitle: string, successText: string) {
    setPendingKey(key);
    setFeedback(null);

    try {
      await task();
      toast({ variant: "success", title: successTitle, description: successText });
      refreshView();
    } catch (error) {
      setFeedback({ type: "error", text: extractErrorMessage(error, "Action failed") });
    } finally {
      setPendingKey(null);
    }
  }

  async function createModule(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = moduleCreateSchema.safeParse(buildModulePayload(moduleForm));
    if (!parsed.success) {
      setModuleFormErrors(flattenZodErrors(parsed.error.flatten()));
      return;
    }

    setModuleFormErrors({});
    await runAction(
      "create-module",
      async () => {
        await apiRequest(`/api/admin/courses/${course.id}/modules`, {
          method: "POST",
          body: JSON.stringify(parsed.data),
        });
        setModuleForm({ title: "", order: "" });
      },
      "Module created",
      `A new module was added to ${course.title}.`,
    );
  }

  async function saveModule(event: React.FormEvent<HTMLFormElement>, moduleId: string) {
    event.preventDefault();
    const values = moduleForms[moduleId] ?? { title: "", order: "" };
    const parsed = moduleCreateSchema.safeParse(buildModulePayload(values));
    if (!parsed.success) {
      setModuleErrors((current) => ({ ...current, [moduleId]: flattenZodErrors(parsed.error.flatten()) }));
      return;
    }

    setModuleErrors((current) => ({ ...current, [moduleId]: {} }));
    await runAction(
      `update-module-${moduleId}`,
      async () => {
        await apiRequest(`/api/admin/modules/${moduleId}`, {
          method: "PATCH",
          body: JSON.stringify(parsed.data),
        });
      },
      "Module updated",
      "Module settings saved.",
    );
  }

  async function saveLesson(event: React.FormEvent<HTMLFormElement>, lessonId: string) {
    event.preventDefault();
    const values = lessonForms[lessonId] ?? { title: "", order: "", durationMin: "", videoUrl: "" };
    const parsed = lessonCreateSchema.safeParse(buildLessonPayload(values));
    if (!parsed.success) {
      setLessonErrors((current) => ({ ...current, [lessonId]: flattenZodErrors(parsed.error.flatten()) }));
      return;
    }

    setLessonErrors((current) => ({ ...current, [lessonId]: {} }));
    await runAction(
      `update-lesson-${lessonId}`,
      async () => {
        await apiRequest(`/api/admin/lessons/${lessonId}`, {
          method: "PATCH",
          body: JSON.stringify(parsed.data),
        });
      },
      "Lesson updated",
      "Lesson metadata saved.",
    );
  }

  async function createLesson(event: React.FormEvent<HTMLFormElement>, moduleId: string) {
    event.preventDefault();
    const key = `new-${moduleId}`;
    const values = lessonForms[key] ?? { title: "", order: "", durationMin: "", videoUrl: "" };
    const parsed = lessonCreateSchema.safeParse(buildLessonPayload(values));
    if (!parsed.success) {
      setLessonErrors((current) => ({ ...current, [key]: flattenZodErrors(parsed.error.flatten()) }));
      return;
    }

    setLessonErrors((current) => ({ ...current, [key]: {} }));
    await runAction(
      `create-lesson-${moduleId}`,
      async () => {
        await apiRequest(`/api/admin/modules/${moduleId}/lessons`, {
          method: "POST",
          body: JSON.stringify(parsed.data),
        });
        setLessonForms((current) => ({
          ...current,
          [key]: { title: "", order: "", durationMin: "", videoUrl: "" },
        }));
      },
      "Lesson created",
      "A new lesson was added to the module.",
    );
  }

  async function runConfirmedAction() {
    if (!confirmState) {
      return;
    }

    setConfirmPending(true);
    setFeedback(null);

    try {
      await confirmState.action();
      toast({ variant: "success", title: "Action completed", description: confirmState.confirmText });
      setConfirmState(null);
      refreshView();
    } catch (error) {
      setFeedback({ type: "error", text: extractErrorMessage(error, "Action failed") });
    } finally {
      setConfirmPending(false);
      setPendingKey(null);
    }
  }

  return (
    <div className="space-y-5">
      <FeedbackBanner feedback={feedback} />

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-3">
          <div>
            <CardTitle className="font-display text-3xl text-slate-800">Content Management</CardTitle>
            <p className="text-muted-foreground text-sm">{course.title}</p>
          </div>
        </CardHeader>
        <CardContent>
          <form
            className="grid gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 md:grid-cols-[1fr_120px_auto]"
            onSubmit={createModule}
          >
            <div className="grid gap-2">
              <Label htmlFor="module-title">New module title</Label>
              <Input
                id="module-title"
                value={moduleForm.title}
                className={inputClass(!!firstError(moduleFormErrors, "title"))}
                onChange={(event) => setModuleForm((current) => ({ ...current, title: event.target.value }))}
                required
              />
              <FieldErrorText message={firstError(moduleFormErrors, "title")} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="module-order">Order</Label>
              <Input
                id="module-order"
                type="number"
                min={1}
                value={moduleForm.order}
                className={inputClass(!!firstError(moduleFormErrors, "order"))}
                onChange={(event) => setModuleForm((current) => ({ ...current, order: event.target.value }))}
              />
              <FieldErrorText message={firstError(moduleFormErrors, "order")} />
            </div>
            <div className="flex items-end">
              <PendingButton type="submit" pending={pendingKey === "create-module"} className="w-full">
                Add module
              </PendingButton>
            </div>
            <div className="md:col-span-3">
              <FieldErrorText message={firstError(moduleFormErrors, "root")} />
            </div>
          </form>
        </CardContent>
      </Card>

      <div className="grid gap-4">
        {course.modules
          .slice()
          .sort((a, b) => a.order - b.order)
          .map((moduleItem) => {
            const currentModule = moduleForms[moduleItem.id] ?? {
              title: moduleItem.title,
              order: String(moduleItem.order),
            };
            const currentModuleErrors = moduleErrors[moduleItem.id] ?? {};
            const newLessonKey = `new-${moduleItem.id}`;
            const newLesson = lessonForms[newLessonKey] ?? { title: "", order: "", durationMin: "", videoUrl: "" };
            const newLessonErrors = lessonErrors[newLessonKey] ?? {};

            return (
              <Card key={moduleItem.id}>
                <CardHeader className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <CardTitle className="text-xl text-slate-800">
                      {moduleItem.order}. {moduleItem.title}
                    </CardTitle>
                    <div className="flex gap-2">
                      <PendingButton
                        type="button"
                        size="sm"
                        pending={pendingKey === `delete-module-${moduleItem.id}`}
                        variant="outline"
                        onClick={() => {
                          setPendingKey(`delete-module-${moduleItem.id}`);
                          setConfirmState({
                            title: "Delete module?",
                            description: `${moduleItem.title} and all lessons inside it will be removed.`,
                            confirmText: "Delete module",
                            variant: "destructive",
                            action: async () => {
                              await apiRequest(`/api/admin/modules/${moduleItem.id}`, { method: "DELETE" });
                            },
                          });
                        }}
                      >
                        <Trash2 className="h-4 w-4" /> Delete module
                      </PendingButton>
                    </div>
                  </div>

                  <form
                    className="grid gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 md:grid-cols-[1fr_120px_auto]"
                    onSubmit={(event) => saveModule(event, moduleItem.id)}
                  >
                    <div className="grid gap-2">
                      <Label htmlFor={`module-${moduleItem.id}-title`}>Module title</Label>
                      <Input
                        id={`module-${moduleItem.id}-title`}
                        value={currentModule.title}
                        className={inputClass(!!firstError(currentModuleErrors, "title"))}
                        onChange={(event) => setModuleField(moduleItem.id, { title: event.target.value })}
                      />
                      <FieldErrorText message={firstError(currentModuleErrors, "title")} />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor={`module-${moduleItem.id}-order`}>Order</Label>
                      <Input
                        id={`module-${moduleItem.id}-order`}
                        type="number"
                        min={1}
                        value={currentModule.order}
                        className={inputClass(!!firstError(currentModuleErrors, "order"))}
                        onChange={(event) => setModuleField(moduleItem.id, { order: event.target.value })}
                      />
                      <FieldErrorText message={firstError(currentModuleErrors, "order")} />
                    </div>
                    <div className="flex items-end">
                      <PendingButton type="submit" pending={pendingKey === `update-module-${moduleItem.id}`} className="w-full">
                        Save module
                      </PendingButton>
                    </div>
                    <div className="md:col-span-3">
                      <FieldErrorText message={firstError(currentModuleErrors, "root")} />
                    </div>
                  </form>
                </CardHeader>
                <CardContent className="space-y-4">
                  {moduleItem.lessons.map((lesson) => {
                    const currentLesson = lessonForms[lesson.id] ?? {
                      title: lesson.title,
                      order: String(lesson.order),
                      durationMin: String(lesson.durationMin),
                      videoUrl: lesson.videoUrl ?? "",
                    };
                    const currentLessonErrors = lessonErrors[lesson.id] ?? {};

                    return (
                      <form
                        key={lesson.id}
                        className="grid gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3 md:grid-cols-12"
                        onSubmit={(event) => saveLesson(event, lesson.id)}
                      >
                        <div className="grid gap-2 md:col-span-3">
                          <Label htmlFor={`lesson-${lesson.id}-title`}>Title</Label>
                          <Input
                            id={`lesson-${lesson.id}-title`}
                            value={currentLesson.title}
                            className={inputClass(!!firstError(currentLessonErrors, "title"))}
                            onChange={(event) => setLessonField(lesson.id, { title: event.target.value })}
                          />
                          <FieldErrorText message={firstError(currentLessonErrors, "title")} />
                        </div>
                        <div className="grid gap-2 md:col-span-1">
                          <Label htmlFor={`lesson-${lesson.id}-order`}>Order</Label>
                          <Input
                            id={`lesson-${lesson.id}-order`}
                            type="number"
                            min={1}
                            value={currentLesson.order}
                            className={inputClass(!!firstError(currentLessonErrors, "order"))}
                            onChange={(event) => setLessonField(lesson.id, { order: event.target.value })}
                          />
                          <FieldErrorText message={firstError(currentLessonErrors, "order")} />
                        </div>
                        <div className="grid gap-2 md:col-span-2">
                          <Label htmlFor={`lesson-${lesson.id}-duration`}>Duration</Label>
                          <Input
                            id={`lesson-${lesson.id}-duration`}
                            type="number"
                            min={1}
                            value={currentLesson.durationMin}
                            className={inputClass(!!firstError(currentLessonErrors, "durationMin"))}
                            onChange={(event) => setLessonField(lesson.id, { durationMin: event.target.value })}
                          />
                          <FieldErrorText message={firstError(currentLessonErrors, "durationMin")} />
                        </div>
                        <div className="grid gap-2 md:col-span-4">
                          <Label htmlFor={`lesson-${lesson.id}-video`}>External video URL (optional)</Label>
                          <Input
                            id={`lesson-${lesson.id}-video`}
                            value={currentLesson.videoUrl}
                            className={inputClass(!!firstError(currentLessonErrors, "videoUrl"))}
                            onChange={(event) => setLessonField(lesson.id, { videoUrl: event.target.value })}
                          />
                          <FieldErrorText message={firstError(currentLessonErrors, "videoUrl")} />
                        </div>
                        <div className="flex items-end gap-2 md:col-span-2">
                          <PendingButton type="submit" pending={pendingKey === `update-lesson-${lesson.id}`} className="flex-1">
                            Save
                          </PendingButton>
                          <PendingButton
                            type="button"
                            pending={pendingKey === `delete-lesson-${lesson.id}`}
                            variant="outline"
                            onClick={() => {
                              setPendingKey(`delete-lesson-${lesson.id}`);
                              setConfirmState({
                                title: "Delete lesson?",
                                description: `${lesson.title} will be removed from the module.`,
                                confirmText: "Delete lesson",
                                variant: "destructive",
                                action: async () => {
                                  await apiRequest(`/api/admin/lessons/${lesson.id}`, { method: "DELETE" });
                                },
                              });
                            }}
                          >
                            <Trash2 className="h-4 w-4" />
                          </PendingButton>
                        </div>
                        <div className="md:col-span-12">
                          <LessonVideoUpload
                            lessonId={lesson.id}
                            title={lesson.title}
                            videoProvider={lesson.videoProvider}
                            videoStatus={lesson.videoStatus}
                            onUploaded={refreshView}
                          />
                        </div>
                        <div className="md:col-span-12">
                          <FieldErrorText message={firstError(currentLessonErrors, "root")} />
                        </div>
                      </form>
                    );
                  })}

                  <form
                    className="grid gap-3 rounded-lg border border-dashed border-slate-300 p-3 md:grid-cols-12"
                    onSubmit={(event) => createLesson(event, moduleItem.id)}
                  >
                    <div className="grid gap-2 md:col-span-3">
                      <Label htmlFor={`new-lesson-title-${moduleItem.id}`}>New lesson</Label>
                      <Input
                        id={`new-lesson-title-${moduleItem.id}`}
                        value={newLesson.title}
                        className={inputClass(!!firstError(newLessonErrors, "title"))}
                        onChange={(event) => setLessonField(newLessonKey, { title: event.target.value })}
                        required
                      />
                      <FieldErrorText message={firstError(newLessonErrors, "title")} />
                    </div>
                    <div className="grid gap-2 md:col-span-2">
                      <Label htmlFor={`new-lesson-order-${moduleItem.id}`}>Order</Label>
                      <Input
                        id={`new-lesson-order-${moduleItem.id}`}
                        type="number"
                        min={1}
                        value={newLesson.order}
                        className={inputClass(!!firstError(newLessonErrors, "order"))}
                        onChange={(event) => setLessonField(newLessonKey, { order: event.target.value })}
                      />
                      <FieldErrorText message={firstError(newLessonErrors, "order")} />
                    </div>
                    <div className="grid gap-2 md:col-span-2">
                      <Label htmlFor={`new-lesson-duration-${moduleItem.id}`}>Duration</Label>
                      <Input
                        id={`new-lesson-duration-${moduleItem.id}`}
                        type="number"
                        min={1}
                        value={newLesson.durationMin}
                        className={inputClass(!!firstError(newLessonErrors, "durationMin"))}
                        onChange={(event) => setLessonField(newLessonKey, { durationMin: event.target.value })}
                        required
                      />
                      <FieldErrorText message={firstError(newLessonErrors, "durationMin")} />
                    </div>
                    <div className="grid gap-2 md:col-span-3">
                      <Label htmlFor={`new-lesson-video-${moduleItem.id}`}>External video URL (optional)</Label>
                      <Input
                        id={`new-lesson-video-${moduleItem.id}`}
                        value={newLesson.videoUrl}
                        className={inputClass(!!firstError(newLessonErrors, "videoUrl"))}
                        onChange={(event) => setLessonField(newLessonKey, { videoUrl: event.target.value })}
                        placeholder="https://... veya bos birakip Bunny'ye yukle"
                      />
                      <FieldErrorText message={firstError(newLessonErrors, "videoUrl")} />
                    </div>
                    <div className="flex items-end md:col-span-2">
                      <PendingButton type="submit" pending={pendingKey === `create-lesson-${moduleItem.id}`} className="w-full">
                        Add lesson
                      </PendingButton>
                    </div>
                    <div className="md:col-span-12">
                      <FieldErrorText message={firstError(newLessonErrors, "root")} />
                    </div>
                  </form>
                </CardContent>
              </Card>
            );
          })}
      </div>

      <ConfirmDialog
        open={!!confirmState}
        title={confirmState?.title ?? "Confirm action"}
        description={confirmState?.description ?? ""}
        confirmText={confirmState?.confirmText}
        variant={confirmState?.variant}
        pending={confirmPending}
        onConfirm={runConfirmedAction}
        onOpenChange={(open) => {
          if (!open) {
            setConfirmState(null);
            setPendingKey(null);
          }
        }}
      />
    </div>
  );
}
