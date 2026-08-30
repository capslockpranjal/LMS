import type { Core } from '@strapi/strapi';

export const ROLES = {
  ADMIN: 'Admin',
  CONTENT_MANAGER: 'Content Manager',
  INSTRUCTOR: 'Instructor',
  STUDENT: 'Student',
} as const;

export type RoleName = (typeof ROLES)[keyof typeof ROLES];

type UserWithRole = {
  id: number;
  role?: { name?: string } | null;
};

export async function getUserWithRole(
  strapi: Core.Strapi,
  userId: number
): Promise<UserWithRole | null> {
  return strapi.db.query('plugin::users-permissions.user').findOne({
    where: { id: userId },
    populate: ['role'],
  }) as Promise<UserWithRole | null>;
}

export async function getRoleName(strapi: Core.Strapi, userId: number): Promise<string | null> {
  const user = await getUserWithRole(strapi, userId);
  return user?.role?.name ?? null;
}

export function hasRole(roleName: string | null, ...allowed: RoleName[]): boolean {
  return roleName !== null && allowed.includes(roleName as RoleName);
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function forbidden(ctx: any) {
  return ctx.forbidden('You do not have permission to perform this action');
}

export async function isEnrolled(
  strapi: Core.Strapi,
  studentId: number,
  courseId: number
): Promise<boolean> {
  const enrollment = await strapi.db.query('api::enrollment.enrollment').findOne({
    where: { student: studentId, course: courseId },
  });
  return Boolean(enrollment);
}

export async function isCourseInstructor(
  strapi: Core.Strapi,
  userId: number,
  courseId: number
): Promise<boolean> {
  const course = await strapi.db.query('api::course.course').findOne({
    where: { id: courseId },
    populate: ['instructor'],
  });
  const instructorId = (course?.instructor as { id?: number } | null)?.id;
  return instructorId === userId;
}

export function stripQuizAnswers(questions: unknown): unknown {
  if (!Array.isArray(questions)) return questions;
  return questions.map((q: Record<string, unknown>) => {
    const { correctIndex, ...rest } = q;
    return rest;
  });
}
