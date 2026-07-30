import { ref } from 'vue';
import { RouteLocationNormalized, useRouter } from 'vue-router';

const usePageLoader = () => {
  const router = useRouter();

  // Задержка для определения скрытия лоадера
  const DELAY_VISIBLE_SECONDS = 500;

  const isLoading = ref(false);
  const isLoaded = ref(false);

  let dateStart = null;
  let delayFinishedTime = 0;
  let routePathNext = '';

  let setTimeouteObj = null;

  /**
   * Функция запуска начала загрузки страницы
   *
   * Устанавливает значения на начало перехода и запускает isLoading
   * @param to
   */
  const startNextPath = (to: RouteLocationNormalized): void => {
    routePathNext = to.fullPath;
    dateStart = Date.now();
    isLoading.value = true;
  };

  router.beforeEach((to, from) => {
    if (to.path === from.path) return;

    // Если пытаются переходить на другую страницу, когда предыдущий переход не завершился, то сбрасываем isLoading
    if (routePathNext && routePathNext !== to.fullPath && isLoading.value) {
      isLoading.value = false;

      // Используем setTimeout, чтобы дождаться сброса анимации
      setTimeouteObj = setTimeout(() => {
        startNextPath(to);
      });

      return;
    }

    startNextPath(to);
  });

  router.afterEach((to, from) => {
    if (to.path === from.path) return;

    // Сбрасываем значения путя для следующего перехода
    routePathNext = '';

    // Записываем сколько прошло времени с начала перехода
    delayFinishedTime = Date.now() - dateStart;

    isLoading.value = false;

    // Очищаем таймер, если он существует
    if (setTimeouteObj) clearTimeout(setTimeouteObj);

    // Если странциа грузиться дольше DELAY_VISIBLE_SECONDS, то дожидаемся завершения анимации,
    // иначе сразу скрываем
    if (delayFinishedTime < DELAY_VISIBLE_SECONDS) {
      isLoaded.value = false;
    } else {
      isLoaded.value = true;

      // Запускаем таймер, чтобы дождаться завершения анимации
      setTimeout(() => {
        isLoaded.value = false;
      }, 500);
    }
  });

  return { isLoading, isLoaded };
};

export default usePageLoader;
