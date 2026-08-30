import type { Context } from 'koa';
import { ROLES, getRoleName, hasRole, forbidden } from '../../../utils/rbac';

export default {
  /** Authenticated profile with role (JWT /users/me omits role). */
  async me(ctx: Context) {
    const user = ctx.state.user;
    if (!user) return ctx.unauthorized();

    const full = await strapi.db.query('plugin::users-permissions.user').findOne({
      where: { id: user.id },
      populate: ['role'],
    });
    if (!full) return ctx.notFound('User not found');

    const safe = { ...full } as Record<string, unknown>;
    delete safe.password;
    delete safe.resetPasswordToken;
    delete safe.confirmationToken;
    ctx.body = safe;
  },

  async stats(ctx: Context) {
    const user = ctx.state.user;
    if (!user) return ctx.unauthorized();

    const roleName = await getRoleName(strapi, user.id);
    if (!hasRole(roleName, ROLES.ADMIN)) return forbidden(ctx);

    const roles = await strapi.db.query('plugin::users-permissions.role').findMany();
    const usersByRole: Record<string, number> = {};

    for (const role of roles) {
      const count = await strapi.db.query('plugin::users-permissions.user').count({
        where: { role: role.id },
      });
      usersByRole[role.name] = count;
    }

    const courseCount = await strapi.db.query('api::course.course').count();
    const enrollmentCount = await strapi.db.query('api::enrollment.enrollment').count();

    ctx.body = {
      data: {
        usersByRole,
        courseCount,
        enrollmentCount,
      },
    };
  },

  async updateUserRole(ctx: Context) {
    const user = ctx.state.user;
    if (!user) return ctx.unauthorized();

    const roleName = await getRoleName(strapi, user.id);
    if (!hasRole(roleName, ROLES.ADMIN)) return forbidden(ctx);

    const targetUserId = Number(ctx.params.id);
    const { role } = ctx.request.body as { role?: string };

    if (!targetUserId) return ctx.badRequest('Invalid user id');
    if (!role) return ctx.badRequest('role is required');

    const targetRole = await strapi.db.query('plugin::users-permissions.role').findOne({
      where: { name: role },
    });
    if (!targetRole) return ctx.badRequest(`Role "${role}" not found`);

    const updated = await strapi.db.query('plugin::users-permissions.user').update({
      where: { id: targetUserId },
      data: { role: targetRole.id },
      populate: ['role'],
    });

    ctx.body = { data: updated };
  },
};
