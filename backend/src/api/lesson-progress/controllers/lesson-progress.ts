import { factories } from '@strapi/strapi';
import { ROLES, getRoleName, hasRole, forbidden, isEnrolled } from '../../../utils/rbac';

export default factories.createCoreController(
  'api::lesson-progress.lesson-progress',
  ({ strapi }) => ({
    async complete(ctx) {
      const user = ctx.state.user;
      if (!user) return ctx.unauthorized();

      const roleName = await getRoleName(strapi, user.id);
      if (!hasRole(roleName, ROLES.STUDENT)) return forbidden(ctx);

      const { lessonId } = ctx.request.body as { lessonId?: number | string };
      if (lessonId == null || lessonId === '') return ctx.badRequest('lessonId is required');

      const key = String(lessonId);
      let lesson = await strapi.db.query('api::lesson.lesson').findOne({
        where: { documentId: key },
        populate: ['course'],
      });
      if (!lesson && /^\d+$/.test(key)) {
        lesson = await strapi.db.query('api::lesson.lesson').findOne({
          where: { id: Number(key) },
          populate: ['course'],
        });
      }
      if (!lesson) return ctx.notFound('Lesson not found');

      const numericLessonId = lesson.id as number;
      const courseId = (lesson.course as { id?: number } | null)?.id;
      if (!courseId) return ctx.badRequest('Lesson is not linked to a course');

      const enrolled = await isEnrolled(strapi, user.id, courseId);
      if (!enrolled) return forbidden(ctx);

      const existing = await strapi.db.query('api::lesson-progress.lesson-progress').findOne({
        where: { student: user.id, lesson: numericLessonId },
      });

      let progress;
      if (existing) {
        progress = await strapi.db.query('api::lesson-progress.lesson-progress').update({
          where: { id: existing.id },
          data: { completed: true, completedAt: new Date(), course: courseId },
        });
      } else {
        progress = await strapi.db.query('api::lesson-progress.lesson-progress').create({
          data: {
            student: user.id,
            lesson: numericLessonId,
            course: courseId,
            completed: true,
            completedAt: new Date(),
          },
        });
      }

      const lessons = await strapi.db.query('api::lesson.lesson').findMany({
        where: { course: courseId },
      });
      const totalLessons = lessons.length;
      const completedRows = await strapi.db.query('api::lesson-progress.lesson-progress').findMany({
        where: { student: user.id, course: courseId, completed: true },
      });
      const completedLessons = completedRows.length;
      const progressPercent =
        totalLessons === 0 ? 0 : Math.round((completedLessons / totalLessons) * 100);

      ctx.body = {
        data: {
          progress,
          courseId,
          totalLessons,
          completedLessons,
          progressPercent,
        },
      };
    },
  })
);
