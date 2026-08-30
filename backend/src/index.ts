import type { Core } from '@strapi/strapi';
import { bootstrapLms } from './bootstrap/lms';

export default {
  register(/* { strapi }: { strapi: Core.Strapi } */) {},

  async bootstrap({ strapi }: { strapi: Core.Strapi }) {
    await bootstrapLms(strapi);
  },
};
