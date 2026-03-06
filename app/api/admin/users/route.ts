import { NextResponse } from "next/server";

import { db } from "@/lib/db";
import {
  formatZodIssues,
  generateTemporaryPassword,
  hashPassword,
  makeFieldIssues,
  normalizeEmail,
  parseJsonBody,
  serializeUser,
  userCreateSchema,
} from "@/lib/admin-api";
import { requireAdminForApi } from "@/lib/api-auth";

export async function GET() {
  const authResult = await requireAdminForApi();
  if ("error" in authResult) {
    return authResult.error;
  }

  const users = await db.user.findMany({
    include: {
      enrollments: {
        select: { courseId: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({
    data: users.map(serializeUser),
  });
}

export async function POST(request: Request) {
  const authResult = await requireAdminForApi();
  if ("error" in authResult) {
    return authResult.error;
  }

  const body = await parseJsonBody(request);
  const parsed = userCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload", issues: formatZodIssues(parsed.error) }, { status: 400 });
  }

  const email = normalizeEmail(parsed.data.email);
  const existingUser = await db.user.findUnique({ where: { email } });
  if (existingUser) {
    return NextResponse.json({ error: "Email already exists", issues: makeFieldIssues("email", "Email already exists") }, { status: 409 });
  }

  const temporaryPassword = generateTemporaryPassword();
  const passwordHash = await hashPassword(temporaryPassword);

  const user = await db.user.create({
    data: {
      name: parsed.data.name,
      email,
      role: parsed.data.role,
      isActive: parsed.data.isActive,
      passwordHash,
    },
    include: {
      enrollments: {
        select: { courseId: true },
      },
    },
  });

  return NextResponse.json(
    {
      data: serializeUser(user),
      temporaryPassword,
    },
    { status: 201 },
  );
}
