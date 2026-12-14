<template>
  <YModal
    v-if="release"
    aria-labelledby="erp-release-title"
    class="release-notes-dialog"
    data-testid="ReleaseNotes"
    position="center"
    width="100%"
    :open="true"
    @close="dismiss(false)"
  >
    <div class="release-notes">
      <header class="release-notes__header">
        <h2 id="erp-release-title">
          {{ needsReload ? 'Доступна версия' : 'ERP обновлена до версии' }}
          <strong class="release-notes__version">{{ release.version }}</strong>
        </h2>
        <button
          aria-label="Закрыть"
          class="release-notes__close"
          type="button"
          @click="dismiss(false)"
        >
          ×
        </button>
      </header>
      <div v-if="sections.length" class="release-notes__sections">
        <section v-for="section in sections" :key="section.title">
          <h3>{{ section.title }}</h3>
          <ol>
            <li v-for="note in section.notes" :key="note">{{ note }}</li>
          </ol>
        </section>
      </div>
      <YButton
        class="release-notes__action"
        data-testid="ReleaseNotes-Action"
        type="primary"
        @click="dismiss(needsReload)"
      >
        {{ needsReload ? 'Обновить' : 'Понятно' }}
      </YButton>
    </div>
  </YModal>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import { useAuthStore } from '@/stores/auth';
import serverApi from '@/utils/api/server-api';
import { releaseSections } from './areas.mjs';
import { compareVersions, parseRelease } from './release';
import type { ErpRelease } from './interface/release';

const auth = useAuthStore();
const userId = computed(() => auth.getAuth?.id as number | undefined);
const loadedVersion =
  document.querySelector<HTMLMetaElement>('meta[name="erp-release"]')
    ?.content ?? '';
const release = ref<ErpRelease | null>(null);
const sections = computed(() => releaseSections(release.value?.notes ?? []));
const needsReload = computed(
  () => !!release.value && release.value.version !== loadedVersion
);
let request: AbortController | undefined;
let timer: number | undefined;
let dismissedVersion = '';

/** Локальная квитанция переживает перезагрузку до подтверждения сервером. */
function receiptKey(id: number, version: string): string {
  return `erp.release.seen.${id}.${version}`;
}

/** Уведомление остаётся доступным в браузерах с ограничениями локального хранилища. */
function hasPendingReceipt(id: number, version: string): boolean {
  try {
    return localStorage.getItem(receiptKey(id, version)) === '1';
  } catch {
    return false;
  }
}

/** Проверяет ответ стандартного транспорта, который также может вернуть файл или строку. */
function readSeen(response: unknown): boolean | undefined {
  if (
    response &&
    typeof response === 'object' &&
    'seen' in response &&
    typeof response.seen === 'boolean'
  ) {
    return response.seen;
  }
}

/** Привязывает подтверждение к текущей сессии средствами обычного клиента ERP. */
async function syncReceipt(id: number, version: string): Promise<void> {
  if (userId.value !== id) return;

  const response = await serverApi.put<{ seen: boolean }>(
    `/users/me/release-notes/${version}`,
    {},
    { parsed: true, request: { keepalive: true } }
  );

  if (readSeen(response)) localStorage.removeItem(receiptKey(id, version));
}

/** Читает только подтверждённый выпуск. Сбой сети повторяется при следующей проверке. */
async function checkRelease(): Promise<void> {
  const id = userId.value;
  if (!id || !loadedVersion || request || document.hidden) return;

  const active = new AbortController();
  request = active;

  try {
    const response = await fetch('/erp-updates/latest.json', {
      cache: 'no-store',
      signal: active.signal
    });
    if (!response.ok) return;

    const current = parseRelease(await response.json());
    if (!current || active.signal.aborted) return;
    if (compareVersions(current.version, loadedVersion) < 0) {
      release.value = null;
      return;
    }

    if (hasPendingReceipt(id, current.version)) {
      release.value = null;
      await syncReceipt(id, current.version);
      return;
    }
    if (dismissedVersion === current.version) return;

    const result = await serverApi.get<{ seen: boolean }>(
      `/users/me/release-notes/${current.version}`,
      { parsed: true }
    );

    if (
      !active.signal.aborted &&
      userId.value === id &&
      dismissedVersion !== current.version
    ) {
      release.value = readSeen(result) === false ? current : null;
    }
  } catch {
    // Проверка выпуска повторится при возврате во вкладку или по таймеру.
  } finally {
    if (request === active) request = undefined;
  }
}

/** Закрывает окно сразу. Переход на текущий адрес сохраняет маршрут и параметры. */
function dismiss(reload: boolean): void {
  const version = release.value?.version;
  const id = userId.value;
  if (!id || !version) return;

  dismissedVersion = version;
  release.value = null;
  try {
    localStorage.setItem(receiptKey(id, version), '1');
  } catch {
    // Серверная квитанция доступна и при отключённом локальном хранилище.
  }
  void syncReceipt(id, version).catch(() => undefined);
  if (reload) window.location.reload();
}

/** При смене сотрудника предыдущий запрос больше не управляет окном. */
function resetSession(): void {
  request?.abort();
  request = undefined;
  dismissedVersion = '';
  release.value = null;
  void checkRelease();
}

watch(userId, resetSession);

onMounted(() => {
  void checkRelease();
  timer = window.setInterval(checkRelease, 60_000);
  document.addEventListener('visibilitychange', checkRelease);
  window.addEventListener('storage', checkRelease);
});

onUnmounted(() => {
  request?.abort();
  window.clearInterval(timer);
  document.removeEventListener('visibilitychange', checkRelease);
  window.removeEventListener('storage', checkRelease);
});
</script>

<style scoped>
.release-notes-dialog {
  grid-template-columns: minmax(0, 1fr);
  width: 640px;
  max-width: calc(100vw - 32px);
  max-height: calc(100dvh - 32px);
}
.release-notes {
  --release-inset: clamp(20px, 5vw, 32px);
  display: flex;
  flex-direction: column;
  max-height: calc(100dvh - 32px);
  overflow: auto;
  color: var(--text-primary);
}
.release-notes__header {
  position: relative;
  flex: none;
  display: flex;
  align-items: center;
  box-sizing: border-box;
  aspect-ratio: 5 / 2;
  min-height: 148px;
  padding: 16px var(--release-inset);
  background:
    linear-gradient(90deg, #04152d 5%, rgb(4 21 45 / 76%) 30%, transparent 58%),
    #04152d url('@/assets/img/erp-release-cover.webp') right center / auto 100%
      no-repeat;
  color: #fff;
}
.release-notes h2 {
  margin: 0;
  width: 58%;
  font-size: 14px;
  line-height: 1.4;
  font-weight: 500;
}
.release-notes__version {
  display: block;
  margin-top: 4px;
  font-size: clamp(34px, 8vw, 54px);
  line-height: 1.1;
  font-weight: 650;
  font-variant-numeric: tabular-nums;
  overflow-wrap: anywhere;
}
.release-notes__sections {
  display: grid;
  gap: 20px;
  min-height: 0;
  margin: 24px var(--release-inset) 0;
  max-height: 48vh;
  overflow-y: auto;
  overflow-wrap: anywhere;
}
.release-notes h3 {
  margin: 0 0 8px;
  font-size: 16px;
  font-weight: 600;
}
.release-notes ol {
  margin: 0;
  padding-inline-start: 24px;
  list-style: decimal outside;
}
.release-notes li + li {
  margin-top: 8px;
}
.release-notes__action {
  flex: none;
  margin: 24px var(--release-inset) var(--release-inset);
  justify-content: center;
  text-align: center;
}
.release-notes__close {
  position: absolute;
  top: 10px;
  right: 10px;
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  padding: 0;
  border: 1px solid rgb(255 255 255 / 35%);
  border-radius: 6px;
  background: rgb(7 26 51 / 85%);
  color: #fff;
  cursor: pointer;
  font-size: 24px;
  line-height: 1;
}
.release-notes__close:hover {
  background: #071a33;
}
.release-notes__close:focus-visible {
  outline: 2px solid #fff;
  outline-offset: 2px;
}
@media (max-height: 460px) {
  .release-notes {
    --release-inset: 16px;
  }
  .release-notes__header {
    aspect-ratio: auto;
    min-height: clamp(90px, 30dvh, 132px);
    padding-block: 10px;
  }
  .release-notes__version {
    font-size: 30px;
  }
}
</style>
