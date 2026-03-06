import { NextResponse } from "next/server";

import { createBunnyVideo, buildBunnyEmbedUrl, buildBunnyThumbnailUrl, uploadBunnyVideoBinary } from "@/lib/bunny-stream";
import { db } from "@/lib/db";
import { requireAdminForApi } from "@/lib/api-auth";

type LessonVideoRouteContext = {
  params: Promise<{ lessonId: string }>;
};

const MAX_UPLOAD_SIZE_BYTES = 1024 * 1024 * 1024 * 2;

export const runtime = "nodejs";

export async function POST(request: Request, context: LessonVideoRouteContext) {
  const authResult = await requireAdminForApi();
  if ("error" in authResult) {
    return authResult.error;
  }

  const { lessonId } = await context.params;
  const lesson = await db.lesson.findUnique({
    where: { id: lessonId },
    select: { id: true, title: true },
  });

  if (!lesson) {
    return NextResponse.json({ error: "Lesson not found" }, { status: 404 });
  }

  const formData = await request.formData().catch(() => null);
  const fileValue = formData?.get("file");

  if (!(fileValue instanceof File)) {
    return NextResponse.json({ error: "Video file is required" }, { status: 400 });
  }

  if (!fileValue.type.startsWith("video/")) {
    return NextResponse.json({ error: "Only video uploads are allowed" }, { status: 400 });
  }

  if (fileValue.size <= 0 || fileValue.size > MAX_UPLOAD_SIZE_BYTES) {
    return NextResponse.json({ error: "Video file is too large" }, { status: 400 });
  }

  const bunnyVideo = await createBunnyVideo(lesson.title);
  await uploadBunnyVideoBinary(bunnyVideo.guid, fileValue);

  const updatedLesson = await db.lesson.update({
    where: { id: lessonId },
    data: {
      videoUrl: buildBunnyEmbedUrl(bunnyVideo.guid),
      videoProvider: "BUNNY",
      videoAssetId: bunnyVideo.guid,
      videoStatus: "PROCESSING",
      videoThumbnail: buildBunnyThumbnailUrl(bunnyVideo.guid),
    },
  });

  return NextResponse.json({
    data: {
      id: updatedLesson.id,
      videoUrl: updatedLesson.videoUrl,
      videoProvider: updatedLesson.videoProvider,
      videoAssetId: updatedLesson.videoAssetId,
      videoStatus: updatedLesson.videoStatus,
      videoThumbnail: updatedLesson.videoThumbnail,
    },
  });
}
