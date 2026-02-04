import {
  frontendHealthCheck,
  externalServicesHealthCheck
} from '@/utils/health-checks';

// API endpoints для health checks - возвращают только статус
export const healthCheckAPI = {
  // Health check для фронтенда
  async frontendHealth() {
    try {
      const result = await frontendHealthCheck();
      const statusCode = result.status === 'healthy' ? 200 : 503;

      return new Response(JSON.stringify(result), {
        status: statusCode,
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'GET, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type',
          'Cache-Control': 'no-cache, no-store, must-revalidate'
        }
      });
    } catch (error) {
      return new Response(JSON.stringify({ status: 'unhealthy' }), {
        status: 503,
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*'
        }
      });
    }
  },

  // Health check для внешних сервисов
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
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'GET, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type',
          'Cache-Control': 'no-cache, no-store, must-revalidate'
        }
      });
    } catch (error) {
      return new Response(JSON.stringify({ status: 'unhealthy' }), {
        status: 503,
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*'
        }
      });
    }
  },

  // Обработчик CORS preflight запросов
  async handleOptions() {
    return new Response(null, {
      status: 200,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type'
      }
    });
  }
};
