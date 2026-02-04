import { PATH_TO_FILE_CDN, PATH_TO_SOCKET, PATH_TO_SOLIDWORKS, TYPESENSE_URL } from '@/utils/path';

// Health check для фронтенда - просто статус 200/503
export const frontendHealthCheck = async (): Promise<{ status: string }> => {
  try {
    // Быстрая проверка базовой функциональности
    const checks = [
      !!window.localStorage,
      !!window.sessionStorage,
      !!window.fetch,
      !!window.EventSource,
      typeof WebSocket !== 'undefined'
    ];

    const allHealthy = checks.every(Boolean);
    
    return {
      status: allHealthy ? 'healthy' : 'unhealthy'
    };
  } catch (error) {
    return {
      status: 'unhealthy'
    };
  }
};

// Health check для внешних сервисов - просто статус 200/503
export const externalServicesHealthCheck = async (): Promise<{ status: string }> => {
  const services = [
    { url: TYPESENSE_URL, type: 'typesense' },
    { url: PATH_TO_FILE_CDN, type: 'minio' },
    { url: PATH_TO_SOCKET, type: 'socket' },
    { url: PATH_TO_SOLIDWORKS, type: 'solidworks' },
    { url: import.meta.env.VITE_PATH_TO_SERVER, type: 'api' }
  ];

  try {
    const results = await Promise.allSettled(
      services.map(async (service) => {
        const startTime = performance.now();
        
        try {
          if (service.type === 'socket') {
            // WebSocket проверка
            await new Promise((resolve, reject) => {
              const ws = new WebSocket(service.url.replace('http', 'ws'));
              ws.onopen = () => {
                ws.close();
                resolve(true);
              };
              ws.onerror = reject;
              setTimeout(() => {
                ws.close();
                reject(new Error('Timeout'));
              }, 3000);
            });
          } else {
            // HTTP проверка
            const checkUrl = service.type === 'typesense' || service.type === 'solidworks' 
              ? `${service.url}/health` 
              : service.type === 'api' 
              ? `${service.url}/api/settings/edizm`
              : service.url;
              
            await fetch(checkUrl, { 
              method: service.type === 'minio' ? 'HEAD' : 'GET',
              mode: 'cors',
              signal: AbortSignal.timeout(3000)
            });
          }
          return true;
        } catch (error) {
          return false;
        }
      })
    );

    const healthyCount = results.filter(r => r.status === 'fulfilled' && r.value).length;
    const totalCount = results.length;
    
    // Если хотя бы один сервис работает, считаем degraded
    // Если все работают - healthy
    // Если ни один не работает - unhealthy
    const status = healthyCount === totalCount ? 'healthy' : 
                   healthyCount > 0 ? 'degraded' : 'unhealthy';

    return { status };
  } catch (error) {
    return { status: 'unhealthy' };
  }
};
