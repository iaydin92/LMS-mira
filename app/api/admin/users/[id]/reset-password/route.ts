import { NextResponse } from "next/server";

import { db } from "@/lib/db";
import {
  generateTemporaryPassword,
  hashPassword,
  serializeUser,
} from "@/lib/admin-api";
import { requireAdminForApi } from "@/lib/api-auth";

type ResetPasswordRouteContext = {
  params: Promise<{ id: string }>;
};

export async function POST(_: Request, context: ResetPasswordRouteContext) {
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

  const temporaryPassword = generateTemporaryPassword();
  const passwordHash = await hashPassword(temporaryPassword);

  const updatedUser = await db.user.update({
    where: { id },
    data: { passwordHash },
    include: {
      enrollments: {
        select: { courseId: true },
      },
    },
  });

  return NextResponse.json({
    data: serializeUser(updatedUser),
    temporaryPassword,
  });
}
