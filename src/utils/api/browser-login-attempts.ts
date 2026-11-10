import { ref } from 'vue';
import {
  isTooManyRequestsError,
  isUnauthorizedError,
  TooManyRequestsError
} from '@pksep/reqi';
import type { IBrowserLoginAttempts } from '@/utils/interface/browser-login-attempts';

export const BROWSER_LOGIN_ATTEMPTS_KEY = 'erp:browser-login-attempts';
export const browserLoginBlockedUntil = ref(0);

let loginQueue: Promise<void> = Promise.resolve();

/** Читает общий для аккаунтов счётчик и сбрасывает истёкшую блокировку. */
const readLoginAttempts = (): IBrowserLoginAttempts => {
  const empty = { failures: 0, blockedUntil: 0 };

  try {
    const stored: unknown = JSON.parse(
      localStorage.getItem(BROWSER_LOGIN_ATTEMPTS_KEY) || 'null'
    );

    if (
      !stored ||
      typeof stored !== 'object' ||
      !('failures' in stored) ||
      !Number.isInteger(stored.failures) ||
      typeof stored.failures !== 'number' ||
      stored.failures < 0 ||
      stored.failures > 3 ||
      !('blockedUntil' in stored) ||
      typeof stored.blockedUntil !== 'number' ||
      !Number.isFinite(stored.blockedUntil) ||
      stored.blockedUntil < 0
    ) {
      return empty;
    }

    // После минуты доступны три новые попытки независимо от выбранного табеля.
    if (stored.blockedUntil > 0 && stored.blockedUntil <= Date.now()) {
      return empty;
    }

    return { failures: stored.failures, blockedUntil: stored.blockedUntil };
  } catch {
    return empty;
  }
};

/** Обновляет реактивное состояние после своей записи или события другой вкладки. */
export const syncBrowserLoginBlock = (): void => {
  browserLoginBlockedUntil.value = readLoginAttempts().blockedUntil;
};

/** Записывает только число ошибок и срок блокировки, без данных аккаунта. */
const saveLoginAttempts = (attempts: IBrowserLoginAttempts): void => {
  localStorage.setItem(BROWSER_LOGIN_ATTEMPTS_KEY, JSON.stringify(attempts));
  syncBrowserLoginBlock();
};

/** Проверяет общую блокировку до HTTP-запроса и учитывает только ошибки входа. */
const executeLogin = async <T>(request: () => Promise<T>): Promise<T> => {
  const attempts = readLoginAttempts();
  syncBrowserLoginBlock();

  if (attempts.blockedUntil > Date.now()) {
    throw new TooManyRequestsError();
  }

  let result: T;

  try {
    result = await request();
  } catch (error) {
    const current = readLoginAttempts();

    // Другие отказы (сеть, права, валидация) не расходуют попытки пароля.
    if (isUnauthorizedError(error)) {
      current.failures += 1;

      if (current.failures >= 3) {
        current.blockedUntil ||= Date.now() + 60000;
        saveLoginAttempts(current);
        throw new TooManyRequestsError();
      }

      saveLoginAttempts(current);
    } else if (isTooManyRequestsError(error)) {
      // Серверная блокировка также закрывает вход для всех аккаунтов браузера.
      current.blockedUntil ||= Date.now() + 60000;
      saveLoginAttempts(current);
    }

    throw error;
  }

  localStorage.removeItem(BROWSER_LOGIN_ATTEMPTS_KEY);
  syncBrowserLoginBlock();

  return result;
};

/** Сериализует вход между вкладками, чтобы параллельные ответы не теряли ошибки. */
export const withBrowserLoginAttempts = <T>(
  request: () => Promise<T>
): Promise<T> => {
  if (globalThis.navigator?.locks) {
    return navigator.locks.request(BROWSER_LOGIN_ATTEMPTS_KEY, () =>
      executeLogin(request)
    );
  }

  // Резерв для браузеров без Web Locks; счётчик всё равно общий в localStorage.
  const pending = loginQueue.then(() => executeLogin(request));
  loginQueue = pending.then(
    (): void => {},
    (): void => {}
  );

  return pending;
};
