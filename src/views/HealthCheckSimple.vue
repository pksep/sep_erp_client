import { frontendHealthCheck, externalServicesHealthCheck } from '@/utils/health-checks';

// Простые компоненты для health check роутов
export default {
  template: `
    <div></div>
  `,
  async setup() {
    // Определяем какой эндпоинт запрошен
    const path = window.location.pathname;
    
    if (path === '/health/frontend') {
      try {
        const result = await frontendHealthCheck();
        const statusCode = result.status === 'healthy' ? 200 : 503;
        
        // Возвращаем простой JSON ответ
        document.body.innerHTML = JSON.stringify(result);
        document.title = 'Health Check';
        
        // Устанавливаем статус через meta тег для парсинга
        const meta = document.createElement('meta');
        meta.name = 'health-status';
        meta.content = result.status;
        document.head.appendChild(meta);
        
      } catch (error) {
        document.body.innerHTML = JSON.stringify({ status: 'unhealthy' });
        const meta = document.createElement('meta');
        meta.name = 'health-status';
        meta.content = 'unhealthy';
        document.head.appendChild(meta);
      }
    } else if (path === '/health/external') {
      try {
        const result = await externalServicesHealthCheck();
        const statusCode = result.status === 'healthy' ? 200 : 
                         result.status === 'degraded' ? 200 : 503;
        
        document.body.innerHTML = JSON.stringify(result);
        document.title = 'Health Check';
        
        const meta = document.createElement('meta');
        meta.name = 'health-status';
        meta.content = result.status;
        document.head.appendChild(meta);
        
      } catch (error) {
        document.body.innerHTML = JSON.stringify({ status: 'unhealthy' });
        const meta = document.createElement('meta');
        meta.name = 'health-status';
        meta.content = 'unhealthy';
        document.head.appendChild(meta);
      }
    }
    
    return {};
  }
};
