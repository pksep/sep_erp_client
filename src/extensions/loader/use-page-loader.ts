import { ref } from 'vue';
import { RouteLocationNormalized, useRouter } from 'vue-router';

const usePageLoader = () => {
  const router = useRouter();

  const DELAY_VISIBLE_SECONDS = 500;

  const isLoading = ref(false);
  const isLoaded = ref(false);

  let dateStart = null;
  let delayFinishedTime = 0;
  let routePathNext = '';

  let setTimeouteObj = null;

  const startNextPath = (to: RouteLocationNormalized): void => {
    routePathNext = to.fullPath;
    dateStart = Date.now();
    isLoading.value = true;
  };

  router.beforeEach(to => {
    if (routePathNext && routePathNext !== to.fullPath) {
      isLoading.value = false;

      setTimeouteObj = setTimeout(() => {
        startNextPath(to);
      });

      return;
    }

    startNextPath(to);
  });

  router.afterEach(() => {
    routePathNext = '';
    delayFinishedTime = Date.now() - dateStart;

    isLoading.value = false;

    if (setTimeouteObj) clearTimeout(setTimeouteObj);

    if (delayFinishedTime < DELAY_VISIBLE_SECONDS) {
      isLoaded.value = false;
    } else {
      isLoaded.value = true;
      setTimeout(() => {
        isLoaded.value = false;
      }, 500);
    }
  });

  return { isLoading, isLoaded };
};

export default usePageLoader;
