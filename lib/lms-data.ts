import { ProgressStatus, Role } from "@prisma/client";

import { db } from "@/lib/db";

export type LessonStatus = ProgressStatus;

export type Lesson = {
  id: string;
  title: string;
  durationMin: number;
  status: LessonStatus;
  videoUrl: string | null;
  videoProvider: "EXTERNAL" | "BUNNY";
  videoStatus: string | null;
  order: number;
  lastPositionSec: number;
};

export type Module = {
  id: string;
  title: string;
  order: number;
  lessons: Lesson[];
};

export type Course = {
  id: string;
  title: string;
  category: string;
  description: string;
  image: string;
  modules: Module[];
};

export type AdminUser = {
  id: string;
  name: string;
  email: string;
  role: Role;
  isActive: boolean;
  assignedCourseIds: string[];
};

function mapCourse(
  raw: {
    id: string;
    title: string;
    category: string;
    description: string;
    image: string;
    modules: Array<{
      id: string;
      title: string;
      order: number;
      lessons: Array<{
        id: string;
        title: string;
        order: number;
        durationMin: number;
        videoUrl: string | null;
        videoProvider?: "EXTERNAL" | "BUNNY";
        videoStatus?: string | null;
        lessonProgress: Array<{
          status: ProgressStatus;
          lastPositionSec: number;
        }>;
      }>;
    }>;
  },
): Course {
  return {
    id: raw.id,
    title: raw.title,
    category: raw.category,
    description: raw.description,
    image: raw.image,
    modules: raw.modules
      .sort((a, b) => a.order - b.order)
      .map((moduleItem) => ({
        id: moduleItem.id,
        title: moduleItem.title,
        order: moduleItem.order,
        lessons: moduleItem.lessons
          .sort((a, b) => a.order - b.order)
          .map((lesson) => ({
            id: lesson.id,
            title: lesson.title,
            order: lesson.order,
            durationMin: lesson.durationMin,
            videoUrl: lesson.videoUrl,
            videoProvider: lesson.videoProvider ?? "EXTERNAL",
            videoStatus: lesson.videoStatus ?? null,
            status: lesson.lessonProgress[0]?.status ?? ProgressStatus.NOT_STARTED,
            lastPositionSec: lesson.lessonProgress[0]?.lastPositionSec ?? 0,
          })),
      })),
  };
}

export async function getStudentCourses(userId: string): Promise<Course[]> {
  const rawCourses = await db.course.findMany({
    where: {
      enrollments: {
        some: { userId },
      },
    },
    include: {
      modules: {
        include: {
          lessons: {
            include: {
              lessonProgress: {
                where: { userId },
                select: { status: true, lastPositionSec: true },
              },
            },
            orderBy: { order: "asc" },
          },
        },
        orderBy: { order: "asc" },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return rawCourses.map(mapCourse);
}

export async function getStudentCourse(userId: string, courseId: string): Promise<Course | null> {
  const rawCourse = await db.course.findFirst({
    where: {
      id: courseId,
      enrollments: {
        some: { userId },
      },
    },
    include: {
      modules: {
        include: {
          lessons: {
            include: {
              lessonProgress: {
                where: { userId },
                select: { status: true, lastPositionSec: true },
              },
            },
            orderBy: { order: "asc" },
          },
        },
        orderBy: { order: "asc" },
      },
    },
  });

  return rawCourse ? mapCourse(rawCourse) : null;
}

export async function getStudentLesson(userId: string, lessonId: string): Promise<
  | {
      course: Course;
      module: Module;
      lesson: Lesson;
    }
  | null
> {
  const rawLesson = await db.lesson.findUnique({
    where: { id: lessonId },
    include: {
      lessonProgress: {
        where: { userId },
        select: { status: true, lastPositionSec: true },
      },
      module: {
        include: {
          course: {
            include: {
              enrollments: {
                where: { userId },
                select: { id: true },
              },
              modules: {
                include: {
                  lessons: {
                    include: {
                      lessonProgress: {
                        where: { userId },
                        select: { status: true, lastPositionSec: true },
                      },
                    },
                    orderBy: { order: "asc" },
                  },
                },
                orderBy: { order: "asc" },
              },
            },
          },
        },
      },
    },
  });

  if (!rawLesson || rawLesson.module.course.enrollments.length === 0) {
    return null;
  }

  const course = mapCourse(rawLesson.module.course);
  const moduleItem = course.modules.find((item) => item.id === rawLesson.moduleId);
  const lessonItem = moduleItem?.lessons.find((item) => item.id === rawLesson.id);

  if (!moduleItem || !lessonItem) {
    return null;
  }

  return {
    course,
    module: moduleItem,
    lesson: lessonItem,
  };
}

export async function getAllCourses(): Promise<Course[]> {
  const rawCourses = await db.course.findMany({
    include: {
      modules: {
        include: {
          lessons: {
            include: {
              lessonProgress: {
                select: { status: true, lastPositionSec: true },
                take: 1,
              },
            },
            orderBy: { order: "asc" },
          },
        },
        orderBy: { order: "asc" },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return rawCourses.map(mapCourse);
}

export async function getCourseById(courseId: string): Promise<Course | null> {
  const rawCourse = await db.course.findUnique({
    where: { id: courseId },
    include: {
      modules: {
        include: {
          lessons: {
            include: {
              lessonProgress: {
                select: { status: true, lastPositionSec: true },
                take: 1,
              },
            },
            orderBy: { order: "asc" },
          },
        },
        orderBy: { order: "asc" },
      },
    },
  });

  return rawCourse ? mapCourse(rawCourse) : null;
}

export async function getAllUsers(): Promise<AdminUser[]> {
  const rawUsers = await db.user.findMany({
    include: {
      enrollments: {
        select: { courseId: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return rawUsers.map((user) => ({
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    isActive: user.isActive,
    assignedCourseIds: user.enrollments.map((item) => item.courseId),
  }));
}

export async function getUserById(userId: string): Promise<AdminUser | null> {
  const user = await db.user.findUnique({
    where: { id: userId },
    include: {
      enrollments: {
        select: { courseId: true },
      },
    },
  });

  if (!user) {
    return null;
  }

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    isActive: user.isActive,
    assignedCourseIds: user.enrollments.map((item) => item.courseId),
  };
}

export function getCourseProgress(course: Course): {
  totalLessons: number;
  completedLessons: number;
  inProgressLessons: number;
  percent: number;
} {
  const lessons = course.modules.flatMap((moduleItem) => moduleItem.lessons);
  const totalLessons = lessons.length;
  const completedLessons = lessons.filter(
    (lesson) => lesson.status === ProgressStatus.COMPLETED,
  ).length;
  const inProgressLessons = lessons.filter(
    (lesson) => lesson.status === ProgressStatus.IN_PROGRESS,
  ).length;

  return {
    totalLessons,
    completedLessons,
    inProgressLessons,
    percent: totalLessons === 0 ? 0 : Math.round((completedLessons / totalLessons) * 100),
  };
}

export function getContinueLesson(course: Course): Lesson | undefined {
  const lessons = course.modules.flatMap((moduleItem) => moduleItem.lessons);

  return (
    lessons.find((lesson) => lesson.status === ProgressStatus.IN_PROGRESS) ??
    lessons.find((lesson) => lesson.status === ProgressStatus.NOT_STARTED) ??
    lessons[0]
  );
}
