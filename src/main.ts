import App from '@/App.vue';
import router from '@/router/index';
import { createApp } from 'vue';
import { SeverityNumber } from '@opentelemetry/api-logs';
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
import '@/assets/style/typography.css';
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
  installGlobalErrorTelemetry,
  telemetryError,
  telemetryFatal,
  telemetryLog
} from '@/telemetry/otel-logs';
import {
  ApiFetchError,
  installApiErrorInterceptor
} from '@/utils/api/error-interceptor';
import { getSafeApiErrorMessage } from '@/utils/api/api-error-message';
import { API_ERROR_MESSAGES } from '@pksep/zod-shared';
import { usePermissionsStore } from '@/stores/permissions';
import { installAuthSessionInterceptor } from '@/utils/api/auth-session-interceptor';
import { installBuildVersionCheck } from '@/utils/build-version';

// @ts-ignore
const app = createApp(App);
const piniaStore = createPinia();
let permissionsRefreshPromise: Promise<void> | null = null;
let isBootstrapping = true;
let fatalStartupRecorded = false;
const fatalRootErrorPhases = new Set([
  'beforeCreate hook',
  'created hook',
  'beforeMount hook',
  'setup function',
  'render function',
  'https://vuejs.org/error-reference/#runtime-bc',
  'https://vuejs.org/error-reference/#runtime-c',
  'https://vuejs.org/error-reference/#runtime-bm',
  'https://vuejs.org/error-reference/#runtime-0',
  'https://vuejs.org/error-reference/#runtime-1'
]);

// Для логов берём шаблон Vue Router, чтобы не передавать значения URL-параметров.
installGlobalErrorTelemetry(
  (): string =>
    router.currentRoute.value.matched.at(-1)?.path ||
    router.resolve(window.location.pathname).matched.at(-1)?.path ||
    '/unknown'
);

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
  // Имя компонента дополняет диагностику ошибки безопасным контекстом интерфейса.
  const componentName =
    instance?.$options?.name || instance?.$options?.__name || 'unknown';

  if (
    isBootstrapping &&
    instance?.$root === instance &&
    fatalRootErrorPhases.has(trace)
  ) {
    // Ошибка инициализации корня может быть поглощена Vue и оставить пустой UI.
    fatalStartupRecorded = true;
    telemetryFatal('app.bootstrap_failed', 'Application bootstrap failed');
  } else {
    // Ошибки других компонентов не означают остановку всего приложения.
    telemetryError('vue.error', err, {
      'vue.component': /^[A-Za-z][A-Za-z0-9_-]{0,79}$/.test(componentName)
        ? componentName
        : 'unknown'
    });
  }

  handleGlobalError(err);

  // Отладочный лог
  console.error(instance?.$options?.__name, '|', trace, '\n', err);
};

app.use(piniaStore);
subscribeForbiddenResponse(refreshPermissionsAfterForbidden);
installForbiddenInterceptor();
installApiErrorInterceptor();
installAuthSessionInterceptor();
installBuildVersionCheck(router);

/**
 * Обрабатывает ошибки из Promise вне контролируемой Vue цепочки.
 */
window.addEventListener('unhandledrejection', event => {
  // Общий сборщик сохраняет причину, cause, доступный stack и связанный requestId.
  telemetryError('browser.unhandled_rejection', event.reason);

  // Передаём причину отклонения Promise в общий обработчик.
  const isHandled = handleGlobalError(event.reason);

  if (isHandled) {
    event.preventDefault();
  }

  console.error('Unhandled promise rejection:', event.reason);
});

try {
  const mountedApp = app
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

  isBootstrapping = false;

  // Vue может вернуть пустой результат, если не нашёл корневой DOM-элемент.
  if (!mountedApp && !fatalStartupRecorded) {
    fatalStartupRecorded = true;
    telemetryFatal('app.bootstrap_failed', 'Application bootstrap failed');
  }

  // Успешный старт фиксируем только при реально смонтированном корне.
  if (mountedApp && !fatalStartupRecorded) {
    telemetryLog(SeverityNumber.INFO, 'app.started', 'Application started');
  }
} catch (error) {
  isBootstrapping = false;

  // Сохраняем прежнее исключение для браузера, но сообщаем о срыве запуска.
  if (!fatalStartupRecorded) {
    fatalStartupRecorded = true;
    telemetryFatal('app.bootstrap_failed', 'Application bootstrap failed');
  }

  throw error;
}
