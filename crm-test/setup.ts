import { beforeEach, vi } from 'vitest';
import { createPinia, setActivePinia } from 'pinia';
import 'fake-indexeddb/auto';
import { config } from '@vue/test-utils';
import type { Component } from 'vue';
import Loader from '@/UI/Loader.vue';

/** Регистрирует настоящие компоненты, без повторной установки внутренних plugin YUI. */
function isYuiComponent(
  entry: [string, unknown]
): entry is [string, Component] {
  const [, value] = entry;

  return (
    typeof value === 'object' &&
    value !== null &&
    ('setup' in value || 'render' in value)
  );
}

vi.mock('@/utils/path', () => ({
  default: 'http://127.0.0.1:54381/',
  PATH_TO_FILE_CDN: 'http://127.0.0.1:54381/files/',
  PATH_TO_FILE_STORAGE: 'http://127.0.0.1:54381/files/',
  PATH_TO_SOCKET: 'ws://127.0.0.1:54381/',
  DEFAULT_AVATAR: '/fixture-avatar.svg',
  DEFAULT_AVATAR_DARK: '/fixture-avatar.svg'
}));

vi.mock('@/extensions/use-tour', () => ({
  useTour: (): { startThisTour: () => void } => ({
    startThisTour: (): void => {}
  })
}));

vi.mock('@/stores/auth', () => ({
  useAuthStore: (): {
    getAuth: { id: number };
    handleUnauthorized: () => void;
  } => ({
    getAuth: { id: 17 },
    handleUnauthorized: (): void => {}
  })
}));

// Node's experimental storage globals differ from the browser's synchronous API.
const storageValues = new Map<string, string>();
const storage: Storage = {
  get length(): number {
    return storageValues.size;
  },
  clear(): void {
    storageValues.clear();
  },
  getItem(key: string): string | null {
    return storageValues.get(key) ?? null;
  },
  key(index: number): string | null {
    return [...storageValues.keys()][index] ?? null;
  },
  removeItem(key: string): void {
    storageValues.delete(key);
  },
  setItem(key: string, value: string): void {
    storageValues.set(key, value);
  }
};

vi.stubGlobal('localStorage', storage);
// YUI измеряет текст после загрузки шрифтов; jsdom не реализует FontFaceSet.
Object.defineProperty(document, 'fonts', {
  configurable: true,
  value: { ready: Promise.resolve() }
});

beforeEach((): void => {
  setActivePinia(createPinia());
});
vi.stubGlobal('CSS', {
  supports: (): boolean => false,
  escape: (value: string): string =>
    value.replace(/[^\w-]/g, character => `\\${character}`)
});

Object.defineProperty(HTMLDialogElement.prototype, 'showModal', {
  value: function showModal(this: HTMLDialogElement): void {
    this.setAttribute('open', '');
  }
});
Object.defineProperty(HTMLDialogElement.prototype, 'close', {
  value: function close(this: HTMLDialogElement): void {
    this.removeAttribute('open');
  }
});

// PDF-просмотрщик YUI загружается вместе с библиотекой, но в этих сценариях не открывается.
vi.stubGlobal('DOMMatrix', class TestDOMMatrix {});
vi.stubGlobal(
  'ResizeObserver',
  class TestResizeObserver {
    /** Среда без layout не отправляет искусственных изменений размеров. */
    observe(): void {}

    /** Завершает наблюдение тестового элемента. */
    unobserve(): void {}

    /** Освобождает наблюдатель между тестами. */
    disconnect(): void {}
  }
);

vi.stubGlobal(
  'IntersectionObserver',
  class TestIntersectionObserver {
    /** Visibility is checked separately in the real browser. */
    observe(): void {}

    /** Removes the observed element without a synthetic layout event. */
    unobserve(): void {}

    /** Releases the test observer. */
    disconnect(): void {}

    /** jsdom has no visibility changes to deliver. */
    takeRecords(): IntersectionObserverEntry[] {
      return [];
    }
  }
);

// YUI и PDF загружаются только после регистрации недостающих API браузера.
const Yui = await import('@pksep/yui');

config.global.components = {
  ...Object.fromEntries(
    Object.entries(Yui)
      .filter(isYuiComponent)
      .map(([name, component]): [string, Component] => [`Y${name}`, component])
  ),
  Loader
};
