export default {
  routes: [
    {
      method: 'GET',
      path: '/courses/:id/progress',
      handler: 'course.getProgress',
      config: {
        policies: [],
      },
    },
  ],
};
