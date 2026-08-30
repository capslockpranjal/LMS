export default {
  routes: [
    {
      method: 'POST',
      path: '/lesson-progresses/complete',
      handler: 'lesson-progress.complete',
      config: { policies: [] },
    },
  ],
};
