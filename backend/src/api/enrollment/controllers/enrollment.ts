import { factories } from '@strapi/strapi';
import { ROLES, getRoleName, hasRole, forbidden } from '../../../utils/rbac';

export default factories.createCoreController('api::enrollment.enrollment', ({ strapi }) => ({
  async enroll(ctx) {
    const user = ctx.state.user;
    if (!user) return ctx.unauthorized();

    const roleName = await getRoleName(strapi, user.id);
    if (!hasRole(roleName, ROLES.STUDENT)) return forbidden(ctx);

    const { courseId } = ctx.request.body as { courseId?: number };
    if (!courseId) return ctx.badRequest('courseId is required');

    const course = await strapi.db.query('api::course.course').findOne({
      where: { id: courseId, publishedAt: { $notNull: true } },
    });
    if (!course) return ctx.notFound('Course not found or not published');

    const existing = await strapi.db.query('api::enrollment.enrollment').findOne({
      where: { student: user.id, course: courseId },
    });
    if (existing) return ctx.conflict('Already enrolled in this course');

    const enrollment = await strapi.db.query('api::enrollment.enrollment').create({
      data: {
        student: user.id,
        course: courseId,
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
