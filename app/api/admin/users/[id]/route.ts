import { NextResponse } from "next/server";

import { db } from "@/lib/db";
import {
  formatZodIssues,
  makeFieldIssues,
  normalizeEmail,
  parseJsonBody,
  serializeUser,
  userUpdateSchema,
} from "@/lib/admin-api";
import { requireAdminForApi } from "@/lib/api-auth";

type UserRouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_: Request, context: UserRouteContext) {
  const authResult = await requireAdminForApi();
  if ("error" in authResult) {
    return authResult.error;
  }

  const { id } = await context.params;
  const user = await db.user.findUnique({
    where: { id },
    include: {
      enrollments: {
        select: { courseId: true },
      },
    },
  });

  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  return NextResponse.json({ data: serializeUser(user) });
}

export async function PATCH(request: Request, context: UserRouteContext) {
  const authResult = await requireAdminForApi();
  if ("error" in authResult) {
    return authResult.error;
  }

  const { id } = await context.params;
  const body = await parseJsonBody(request);
  const parsed = userUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload", issues: formatZodIssues(parsed.error) }, { status: 400 });
  }

  const user = await db.user.findUnique({ where: { id } });
  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  if (parsed.data.email) {
    const email = normalizeEmail(parsed.data.email);
    const emailOwner = await db.user.findFirst({
      where: {
        email,
        NOT: { id },
      },
      select: { id: true },
    });

    if (emailOwner) {
      return NextResponse.json({ error: "Email already exists", issues: makeFieldIssues("email", "Email already exists") }, { status: 409 });
    }
  }

  if (authResult.userId === id && parsed.data.role === "STUDENT") {
    return NextResponse.json({ error: "You cannot downgrade your own admin role" }, { status: 400 });
  }

  const updatedUser = await db.user.update({
    where: { id },
    data: {
      name: parsed.data.name,
      email: parsed.data.email ? normalizeEmail(parsed.data.email) : undefined,
      role: parsed.data.role,
      isActive: parsed.data.isActive,
    },
    include: {
      enrollments: {
        select: { courseId: true },
      },
    },
  });

  return NextResponse.json({ data: serializeUser(updatedUser) });
}

export async function DELETE(_: Request, context: UserRouteContext) {
  const authResult = await requireAdminForApi();
  if ("error" in authResult) {
    return authResult.error;
  }

  const { id } = await context.params;
  const user = await db.user.findUnique({
    where: { id },
    include: {
      enrollments: {
        select: { courseId: true },
      },
    },
  });

  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  if (authResult.userId === id) {
    return NextResponse.json({ error: "You cannot deactivate your own account" }, { status: 400 });
  }

  const updatedUser = await db.user.update({
    where: { id },
    data: { isActive: false },
    include: {
      enrollments: {
        select: { courseId: true },
      },
    },
  });

  return NextResponse.json({ data: serializeUser(updatedUser) });
}
