import { factories } from '@strapi/strapi';
import { ROLES, getRoleName, hasRole, forbidden } from '../../../utils/rbac';

export default factories.createCoreController('api::blog-post.blog-post', ({ strapi }) => ({
  async create(ctx) {
    const user = ctx.state.user;
    if (!user) return ctx.unauthorized();

    const roleName = await getRoleName(strapi, user.id);
    if (!hasRole(roleName, ROLES.ADMIN, ROLES.CONTENT_MANAGER)) return forbidden(ctx);

    ctx.request.body = ctx.request.body || {};
    ctx.request.body.data = {
      ...(ctx.request.body.data || {}),
      author: user.id,
    };

    return super.create(ctx);
  },

  async update(ctx) {
    const user = ctx.state.user;
    if (!user) return ctx.unauthorized();

    const roleName = await getRoleName(strapi, user.id);
    if (!hasRole(roleName, ROLES.ADMIN, ROLES.CONTENT_MANAGER)) return forbidden(ctx);

    if (hasRole(roleName, ROLES.CONTENT_MANAGER)) {
      const post = await strapi.db.query('api::blog-post.blog-post').findOne({
        where: { id: ctx.params.id },
        populate: ['author'],
      });
      const authorId = (post?.author as { id?: number } | null)?.id;
      if (!post || authorId !== user.id) return forbidden(ctx);
    }

    return super.update(ctx);
  },

  async delete(ctx) {
    const user = ctx.state.user;
    if (!user) return ctx.unauthorized();

    const roleName = await getRoleName(strapi, user.id);
    if (!hasRole(roleName, ROLES.ADMIN, ROLES.CONTENT_MANAGER)) return forbidden(ctx);

    if (hasRole(roleName, ROLES.CONTENT_MANAGER)) {
      const post = await strapi.db.query('api::blog-post.blog-post').findOne({
        where: { id: ctx.params.id },
        populate: ['author'],
      });
      const authorId = (post?.author as { id?: number } | null)?.id;
      if (!post || authorId !== user.id) return forbidden(ctx);
    }

    return super.delete(ctx);
  },
}));
