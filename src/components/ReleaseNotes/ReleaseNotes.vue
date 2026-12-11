<template>
  <YModal
    v-if="release"
    aria-labelledby="erp-release-title"
    data-testid="ReleaseNotes"
    position="center"
    width="min(480px, calc(100vw - 32px))"
    :open="true"
    @close="dismiss(false)"
  >
    <div class="release-notes">
      <header class="release-notes__header">
        <h2 id="erp-release-title">
          {{ needsReload ? 'Доступна версия' : 'ERP обновлена до версии' }}
          {{ release.version }}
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
.release-notes {
  display: grid;
  gap: 20px;
  padding: 24px;
  color: var(--text-primary);
}
.release-notes__header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
}
.release-notes h2 {
  margin: 0;
  font-size: 20px;
}
.release-notes__sections {
  display: grid;
  gap: 16px;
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
  justify-content: center;
  text-align: center;
}
.release-notes__close {
  background: transparent;
  color: inherit;
  border: 0;
  cursor: pointer;
  font-size: 24px;
  line-height: 1;
}
</style>
