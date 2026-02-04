import {
  frontendHealthCheck,
  externalServicesHealthCheck
} from '@/utils/health-checks';

// Простые API handlers для health checks
export const healthHandlers = {
  // GET /health/frontend - возвращает 200 если фронтенд здоров, 503 если нет
  async frontendHealth() {
    try {
      const result = await frontendHealthCheck();
      const statusCode = result.status === 'healthy' ? 200 : 503;

      return new Response(JSON.stringify(result), {
        status: statusCode,
        headers: {
          'Content-Type': 'application/json',
          'Cache-Control': 'no-cache, no-store, must-revalidate'
        }
      });
    } catch (error) {
      return new Response(JSON.stringify({ status: 'unhealthy' }), {
        status: 503,
        headers: { 'Content-Type': 'application/json' }
      });
    }
  },

  // GET /health/external - возвращает 200 если сервисы работают, 503 если нет
  async externalServicesHealth() {
    try {
      const result = await externalServicesHealthCheck();
      const statusCode =
        result.status === 'healthy'
          ? 200
          : result.status === 'degraded'
            ? 200
            : 503;

      return new Response(JSON.stringify(result), {
        status: statusCode,
        headers: {
          'Content-Type': 'application/json',
          'Cache-Control': 'no-cache, no-store, must-revalidate'
        }
      });
    } catch (error) {
      return new Response(JSON.stringify({ status: 'unhealthy' }), {
        status: 503,
        headers: { 'Content-Type': 'application/json' }
      });
    }
  }
};
