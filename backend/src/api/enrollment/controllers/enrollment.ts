import { factories } from '@strapi/strapi';
import { ROLES, getRoleName, hasRole, forbidden } from '../../../utils/rbac';

export default factories.createCoreController('api::enrollment.enrollment', ({ strapi }) => ({
  async enroll(ctx) {
    const user = ctx.state.user;
    if (!user) return ctx.unauthorized();

    const roleName = await getRoleName(strapi, user.id);
    if (!hasRole(roleName, ROLES.STUDENT)) return forbidden(ctx);

    const { courseId } = ctx.request.body as { courseId?: number | string };
    if (courseId == null || courseId === '') return ctx.badRequest('courseId is required');

    const key = String(courseId);
    let course = await strapi.db.query('api::course.course').findOne({
      where: { documentId: key, publishedAt: { $notNull: true } },
    });
    if (!course && /^\d+$/.test(key)) {
      course = await strapi.db.query('api::course.course').findOne({
        where: { id: Number(key), publishedAt: { $notNull: true } },
      });
    }
    if (!course) return ctx.notFound('Course not found or not published');

    const numericCourseId = course.id as number;

    const existing = await strapi.db.query('api::enrollment.enrollment').findOne({
      where: { student: user.id, course: numericCourseId },
    });
    if (existing) return ctx.conflict('Already enrolled in this course');

    const enrollment = await strapi.db.query('api::enrollment.enrollment').create({
      data: {
        student: user.id,
        course: numericCourseId,
        enrolledAt: new Date(),
      },
      populate: ['course'],
    });

    ctx.body = { data: enrollment };
  },

  async mine(ctx) {
    const user = ctx.state.user;
    if (!user) return ctx.unauthorized();

    const roleName = await getRoleName(strapi, user.id);
    if (!hasRole(roleName, ROLES.STUDENT)) return forbidden(ctx);

    const enrollments = await strapi.db.query('api::enrollment.enrollment').findMany({
      where: { student: user.id },
      populate: ['course'],
      orderBy: { enrolledAt: 'desc' },
    });

    ctx.body = { data: enrollments };
  },
}));
