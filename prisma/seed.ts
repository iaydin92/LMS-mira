import argon2 from "argon2";

import { PrismaClient, ProgressStatus, Role } from "@prisma/client";
import { createPgAdapter } from "../lib/prisma-adapter";

const prisma = new PrismaClient({
  adapter: createPgAdapter(),
});

async function main() {
  await prisma.lessonProgress.deleteMany();
  await prisma.enrollment.deleteMany();
  await prisma.lesson.deleteMany();
  await prisma.module.deleteMany();
  await prisma.course.deleteMany();
  await prisma.session.deleteMany();
  await prisma.account.deleteMany();
  await prisma.user.deleteMany();

  const [adminHash, studentHash] = await Promise.all([
    argon2.hash("Admin123!"),
    argon2.hash("Student123!"),
  ]);

  await prisma.user.createMany({
    data: [
      {
        id: "user-admin",
        name: "Ceren Kaya",
        email: "admin@example.com",
        role: Role.ADMIN,
        isActive: true,
        passwordHash: adminHash,
      },
      {
        id: "user-1",
        name: "Aylin Demir",
        email: "aylin@example.com",
        role: Role.STUDENT,
        isActive: true,
        passwordHash: studentHash,
      },
      {
        id: "user-2",
        name: "Bora Yildiz",
        email: "bora@example.com",
        role: Role.STUDENT,
        isActive: true,
        passwordHash: studentHash,
      },
      {
        id: "user-3",
        name: "Deniz Acar",
        email: "deniz@example.com",
        role: Role.STUDENT,
        isActive: false,
        passwordHash: studentHash,
      },
    ],
  });

  await prisma.course.createMany({
    data: [
      {
        id: "course-1",
        title: "Full-Stack Web Development Bootcamp",
        category: "Development",
        description: "Build production-ready apps with React, Node.js, and SQL.",
        image:
          "https://images.pexels.com/photos/1181244/pexels-photo-1181244.jpeg?auto=compress&cs=tinysrgb&w=1400",
      },
      {
        id: "course-2",
        title: "Product Strategy & Business Scaling",
        category: "Business",
        description: "Turn product ideas into sustainable growth with proven playbooks.",
        image:
          "https://images.pexels.com/photos/7947663/pexels-photo-7947663.jpeg?auto=compress&cs=tinysrgb&w=1400",
      },
      {
        id: "course-3",
        title: "UI/UX Design: From Wireframe to Prototype",
        category: "Design",
        description: "Craft polished interfaces and ship user-tested prototypes.",
        image:
          "https://images.pexels.com/photos/196644/pexels-photo-196644.jpeg?auto=compress&cs=tinysrgb&w=1400",
      },
    ],
  });

  await prisma.module.createMany({
    data: [
      { id: "mod-1", courseId: "course-1", title: "Frontend Foundations", order: 1 },
      { id: "mod-2", courseId: "course-1", title: "Backend and APIs", order: 2 },
      { id: "mod-3", courseId: "course-2", title: "Product Fundamentals", order: 1 },
      { id: "mod-4", courseId: "course-3", title: "UX Core", order: 1 },
    ],
  });

  await prisma.lesson.createMany({
    data: [
      {
        id: "lesson-1",
        moduleId: "mod-1",
        title: "Modern React Patterns",
        order: 1,
        durationMin: 32,
        videoUrl: "https://player.vimeo.com/video/76979871",
      },
      {
        id: "lesson-2",
        moduleId: "mod-1",
        title: "State Management in Practice",
        order: 2,
        durationMin: 28,
        videoUrl: "https://player.vimeo.com/video/22439234",
      },
      {
        id: "lesson-3",
        moduleId: "mod-2",
        title: "Designing RESTful Services",
        order: 1,
        durationMin: 35,
        videoUrl: "https://player.vimeo.com/video/146022717",
      },
      {
        id: "lesson-4",
        moduleId: "mod-3",
        title: "Defining Product Vision",
        order: 1,
        durationMin: 22,
        videoUrl: "https://player.vimeo.com/video/76979871",
      },
      {
        id: "lesson-5",
        moduleId: "mod-3",
        title: "Roadmapping and Prioritization",
        order: 2,
        durationMin: 27,
        videoUrl: "https://player.vimeo.com/video/22439234",
      },
      {
        id: "lesson-6",
        moduleId: "mod-4",
        title: "User Research Essentials",
        order: 1,
        durationMin: 19,
        videoUrl: "https://player.vimeo.com/video/146022717",
      },
    ],
  });

  await prisma.enrollment.createMany({
    data: [
      { userId: "user-1", courseId: "course-1" },
      { userId: "user-1", courseId: "course-2" },
      { userId: "user-2", courseId: "course-3" },
      { userId: "user-3", courseId: "course-1" },
    ],
  });

  await prisma.lessonProgress.createMany({
    data: [
      {
        userId: "user-1",
        lessonId: "lesson-1",
        status: ProgressStatus.COMPLETED,
        lastPositionSec: 1880,
      },
      {
        userId: "user-1",
        lessonId: "lesson-2",
        status: ProgressStatus.IN_PROGRESS,
        lastPositionSec: 640,
      },
      {
        userId: "user-1",
        lessonId: "lesson-4",
        status: ProgressStatus.IN_PROGRESS,
        lastPositionSec: 420,
      },
      {
        userId: "user-2",
        lessonId: "lesson-6",
        status: ProgressStatus.NOT_STARTED,
        lastPositionSec: 0,
      },
    ],
  });

  console.log("Seed completed");
  console.log("Admin: admin@example.com / Admin123!");
  console.log("Student: aylin@example.com / Student123!");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
