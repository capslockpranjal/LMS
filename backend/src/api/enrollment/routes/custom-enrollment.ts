export default {
  routes: [
    {
      method: 'POST',
      path: '/enrollments/enroll',
      handler: 'enrollment.enroll',
      config: { policies: [] },
    },
    {
      method: 'GET',
      path: '/enrollments/mine',
      handler: 'enrollment.mine',
      config: { policies: [] },
    },
  ],
};
