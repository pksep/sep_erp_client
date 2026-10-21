import App from '@/App.vue';
import router from '@/router/index';
import { createApp } from 'vue';
import Loader from '@/UI/Loader.vue';
import Search from '@/UI/Search.vue';
import i18n from '@/langs/config';
import { $tt } from './utils/translate';
import Pagination from '@/UI/Pagination.vue';
import MiniLoader from '@/UI/MiniLoader.vue';
import QuickFilter from '@/UI/QuickFilter.vue';
import Multiselect from '@vueform/multiselect';
import MiniNavigation from '@/UI/MiniNavigation.vue';
import { createPinia } from 'pinia';
import Unicon from '@/utils/unicons';
import Ylibrary from '@pksep/yui';
import '@pksep/yui/styles';
import '@fontsource-variable/inter';
import { isForbiddenError, isServerError } from '@pksep/reqi';
import { showMessage } from '@/utils';
import vNumberColored from '@/utils/directives/v-number-colored';
import vPermissionDisabled from '@/utils/directives/v-permission-disabled';
import {
  installForbiddenInterceptor,
  showForbiddenNotification,
  subscribeForbiddenResponse
} from '@/utils/api/forbidden-interceptor';
import isTypeError from '@/utils/helpers/is-type-error';
import {
  ApiFetchError,
  installApiErrorInterceptor
} from '@/utils/api/error-interceptor';
import { getSafeApiErrorMessage } from '@/utils/api/api-error-message';
import { API_ERROR_MESSAGES } from '@/utils/constants/api-error-messages';
import { usePermissionsStore } from '@/stores/permissions';
import { useAuthStore } from '@/stores/auth';
import { getLocalDevelopmentAuth } from '@/utils/api/local-development-auth';

// @ts-ignore
const app = createApp(App);
const piniaStore = createPinia();
let permissionsRefreshPromise: Promise<void> | null = null;

/** Обновляет разрешения после серверного 403 без повторной отправки запроса. */
const refreshPermissionsAfterForbidden = (): void => {
  // Параллельные перехватчики одного ответа используют общий запрос обновления.
  if (permissionsRefreshPromise) return;

  const permissionsStore = usePermissionsStore();

  // Принудительная загрузка заменяет устаревшую матрицу актуальными правами.
  permissionsRefreshPromise = permissionsStore
    .loadPermissions(true)
    .finally(() => {
      // После завершения следующий независимый 403 сможет обновить права снова.
      permissionsRefreshPromise = null;
    });
};

// Modificate Translit
app.config.globalProperties.$tt = $tt;

document.documentElement.setAttribute('lang', i18n.global.locale.value);

app.config.warnHandler = (msg, instance, trace) => {
  if (msg.includes('Extraneous non-props attributes')) {
    return;
  }
  console.warn(msg, trace);
};

/** Показывает безопасное сообщение для необработанных транспортных ошибок. */
const handleGlobalError = (err: unknown): boolean => {
  if (isForbiddenError(err)) {
    showForbiddenNotification();
  }

  let isHandled = false;
  // Если это ошибка с сервера 500 кода, то показываем сообщение
  if (err instanceof ApiFetchError) {
    // Перехватчик уже учёл метод запроса и неизвестный результат сохранения.
    showMessage('', err.message, 'e');

    isHandled = true;
  } else if (isServerError(err)) {
    showMessage('', getSafeApiErrorMessage(err.status, '', err), 'e');

    isHandled = true;
  } else if (isTypeError(err)) {
    if (err.message.includes('Failed to fetch')) {
      showMessage('', API_ERROR_MESSAGES.NETWORK_ERROR, 'e');
    }

    isHandled = true;
  }

  return isHandled;
};

// глобальная обработка ошибок
// Сработает, если ошибка не была обработана в компоненте
app.config.errorHandler = (err, instance, trace) => {
  handleGlobalError(err);

  // Отладочный лог
  console.error(instance?.$options?.__name, '|', trace, '\n', err);
};

app.use(piniaStore);
subscribeForbiddenResponse(refreshPermissionsAfterForbidden);
installForbiddenInterceptor();
installApiErrorInterceptor();

/**
 * Обрабатывает ошибки из Promise вне контролируемой Vue цепочки.
 */
window.addEventListener('unhandledrejection', event => {
  // Передаём причину отклонения Promise в общий обработчик.
  const isHandled = handleGlobalError(event.reason);

  if (isHandled) {
    event.preventDefault();
  }

  console.error('Unhandled promise rejection:', event.reason);
});

/** Создаёт локальную сессию до первого перехода, сохраняя обычную авторизацию других сборок. */
async function mountApplication(): Promise<void> {
  try {
    const localAuth = await getLocalDevelopmentAuth(
      import.meta.env.VITE_LOCAL_DEVELOPMENT_AUTO_LOGIN,
      window.location
    );
    if (localAuth) {
      useAuthStore().updateAuth({ auth: localAuth });
      // Локальная сессия обновляется до истечения, не прерывая работу редактора.
      window.setInterval(renewLocalDevelopmentSession, 5 * 60 * 1000);
    }
  } catch (error) {
    // Сбой локального помощника оставляет обычную форму входа доступной.
    showMessage(
      '',
      error instanceof Error
        ? error.message
        : 'Не удалось запустить локальную сессию',
      'e'
    );
  }

  app
    .use(i18n)
    .use(router)
    .use(Ylibrary)
    // @ts-ignore
    .use(Unicon, {
      height: 32,
      width: 32
    })
    // @ts-ignore
    .component('Loader', Loader)
    // @ts-ignore
    .component('Search', Search)
    // @ts-ignore
    .component('MiniLoader', MiniLoader)
    // @ts-ignore
    .component('QuickFilter', QuickFilter)
    // @ts-ignore
    .component('MiniNavigation', MiniNavigation)
    .component('Multiselect', Multiselect)
    // @ts-ignore
    .component('Pagination', Pagination)
    .directive('numberColored', vNumberColored)
    .directive('permissionDisabled', vPermissionDisabled)
    .mount('#app');
}

/** Продлевает только явно включённую локальную сессию без сброса данных текущего аккаунта. */
async function renewLocalDevelopmentSession(): Promise<void> {
  try {
    const localAuth = await getLocalDevelopmentAuth(
      import.meta.env.VITE_LOCAL_DEVELOPMENT_AUTO_LOGIN,
      window.location
    );
    if (localAuth) useAuthStore().updateAuth({ auth: localAuth });
  } catch {
    // Краткая недоступность помощника не удаляет ещё действующую сессию.
  }
}

void mountApplication();
