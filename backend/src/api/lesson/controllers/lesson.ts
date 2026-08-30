import type { Core } from '@strapi/strapi';
import { factories } from '@strapi/strapi';
import { ROLES, getRoleName, hasRole, forbidden, isCourseInstructor } from '../../../utils/rbac';

async function getLessonCourseId(strapi: Core.Strapi, lessonId: number) {
  const lesson = await strapi.db.query('api::lesson.lesson').findOne({
    where: { id: lessonId },
    populate: ['course'],
  });
  return (lesson?.course as { id?: number } | null)?.id;
}

export default factories.createCoreController('api::lesson.lesson', ({ strapi }) => ({
  async create(ctx) {
    const user = ctx.state.user;
    if (!user) return ctx.unauthorized();
    const roleName = await getRoleName(strapi, user.id);

    const courseId = ctx.request.body?.data?.course;
    if (hasRole(roleName, ROLES.ADMIN, ROLES.CONTENT_MANAGER)) {
      return super.create(ctx);
    }
    if (hasRole(roleName, ROLES.INSTRUCTOR) && courseId) {
      const owns = await isCourseInstructor(strapi, user.id, Number(courseId));
      if (owns) return super.create(ctx);
    }
    return forbidden(ctx);
  },

  async update(ctx) {
    const user = ctx.state.user;
    if (!user) return ctx.unauthorized();
    const roleName = await getRoleName(strapi, user.id);

    if (hasRole(roleName, ROLES.ADMIN, ROLES.CONTENT_MANAGER)) return super.update(ctx);

    const lessonId = Number(ctx.params.id);
    const courseId = await getLessonCourseId(strapi, lessonId);
    if (hasRole(roleName, ROLES.INSTRUCTOR) && courseId) {
      const owns = await isCourseInstructor(strapi, user.id, courseId);
      if (owns) return super.update(ctx);
    }
    return forbidden(ctx);
  },

  async delete(ctx) {
    const user = ctx.state.user;
    if (!user) return ctx.unauthorized();
    const roleName = await getRoleName(strapi, user.id);

    if (hasRole(roleName, ROLES.ADMIN, ROLES.CONTENT_MANAGER)) return super.delete(ctx);

    const lessonId = Number(ctx.params.id);
    const courseId = await getLessonCourseId(strapi, lessonId);
    if (hasRole(roleName, ROLES.INSTRUCTOR) && courseId) {
      const owns = await isCourseInstructor(strapi, user.id, courseId);
      if (owns) return super.delete(ctx);
    }
    return forbidden(ctx);
  },
}));
