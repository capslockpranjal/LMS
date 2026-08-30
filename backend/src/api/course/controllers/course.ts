import type { Core } from '@strapi/strapi';
import { factories } from '@strapi/strapi';
import {
  ROLES,
  getRoleName,
  hasRole,
  forbidden,
  isEnrolled,
  isCourseInstructor,
} from '../../../utils/rbac';

async function assertCourseWriteAccess(
  strapi: Core.Strapi,
  userId: number,
  roleName: string | null,
  courseId?: number
) {
  if (hasRole(roleName, ROLES.ADMIN, ROLES.CONTENT_MANAGER)) return true;
  if (!hasRole(roleName, ROLES.INSTRUCTOR)) return false;
  if (!courseId) return true;
  return isCourseInstructor(strapi, userId, courseId);
}

export default factories.createCoreController('api::course.course', ({ strapi }) => ({
  async create(ctx) {
    const user = ctx.state.user;
    if (!user) return ctx.unauthorized();
    const roleName = await getRoleName(strapi, user.id);
    if (!(await assertCourseWriteAccess(strapi, user.id, roleName))) return forbidden(ctx);

    if (hasRole(roleName, ROLES.INSTRUCTOR)) {
      ctx.request.body = ctx.request.body || {};
      ctx.request.body.data = {
        ...(ctx.request.body.data || {}),
        instructor: user.id,
      };
    }

    return super.create(ctx);
  },

  async update(ctx) {
    const user = ctx.state.user;
    if (!user) return ctx.unauthorized();
    const roleName = await getRoleName(strapi, user.id);
    const courseId = Number(ctx.params.id);
    if (!(await assertCourseWriteAccess(strapi, user.id, roleName, courseId))) return forbidden(ctx);
    return super.update(ctx);
  },

  async delete(ctx) {
    const user = ctx.state.user;
    if (!user) return ctx.unauthorized();
    const roleName = await getRoleName(strapi, user.id);
    const courseId = Number(ctx.params.id);
    if (!(await assertCourseWriteAccess(strapi, user.id, roleName, courseId))) return forbidden(ctx);
    return super.delete(ctx);
  },

  async getProgress(ctx) {
    const user = ctx.state.user;
    if (!user) return ctx.unauthorized();

    const courseId = Number(ctx.params.id);
    if (!courseId) return ctx.badRequest('Invalid course id');

    const roleName = await getRoleName(strapi, user.id);

    if (hasRole(roleName, ROLES.STUDENT)) {
      const enrolled = await isEnrolled(strapi, user.id, courseId);
      if (!enrolled) return forbidden(ctx);
    } else if (hasRole(roleName, ROLES.INSTRUCTOR)) {
      const owns = await isCourseInstructor(strapi, user.id, courseId);
      if (!owns) return forbidden(ctx);
    } else if (!hasRole(roleName, ROLES.ADMIN, ROLES.CONTENT_MANAGER)) {
      return forbidden(ctx);
    }

    const targetStudentId = hasRole(roleName, ROLES.STUDENT)
      ? user.id
      : Number(ctx.query.studentId) || user.id;

    const lessons = await strapi.db.query('api::lesson.lesson').findMany({
      where: { course: courseId },
    });
    const totalLessons = lessons.length;

    const completedRows = await strapi.db.query('api::lesson-progress.lesson-progress').findMany({
      where: { student: targetStudentId, course: courseId, completed: true },
    });
    const completedLessons = completedRows.length;
    const progressPercent =
      totalLessons === 0 ? 0 : Math.round((completedLessons / totalLessons) * 100);

    ctx.body = {
      data: {
        courseId,
        studentId: targetStudentId,
        totalLessons,
        completedLessons,
        progressPercent,
      },
    };
  },
}));
