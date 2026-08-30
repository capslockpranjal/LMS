export default {
  routes: [
    {
      method: 'GET',
      path: '/lms/me',
      handler: 'admin.me',
      config: { policies: [] },
    },
    {
      method: 'GET',
      path: '/admin/stats',
      handler: 'admin.stats',
      config: { policies: [] },
    },
    {
      method: 'PUT',
      path: '/admin/users/:id/role',
      handler: 'admin.updateUserRole',
      config: { policies: [] },
    },
  ],
};
