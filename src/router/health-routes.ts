import { createRouter, createWebHistory } from 'vue-router';

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/health/frontend',
      name: 'frontend-health',
      component: () => import('@/views/HealthCheck.vue'),
      meta: {
        title: 'Frontend Health Check',
        public: true // Маркируем как публичный маршрут
      }
    },
    {
      path: '/health/external',
      name: 'external-health', 
      component: () => import('@/views/HealthCheck.vue'),
      meta: {
        title: 'External Services Health Check',
        public: true // Маркируем как публичный маршрут
      }
    }
  ]
});

export default router;
