<template>
  <section
    aria-labelledby="device-sessions-title"
    class="device-sessions"
    data-testid="DeviceSessions"
  >
    <header class="device-sessions__header">
      <div>
        <h2 id="device-sessions-title">Центр авторизации</h2>
        <p>Устройства и продукты, в которых используется ваш аккаунт.</p>
      </div>
      <YButton
        size="small"
        type="secondary"
        :disabled="loading || busy"
        @click="loadSessions"
        >Обновить</YButton
      >
    </header>

    <p v-if="loading" role="status">Загружаем устройства…</p>
    <p v-else-if="error" role="alert">{{ error }}</p>
    <template v-else>
      <article
        v-for="session in orderedSessions"
        :key="session.id"
        class="device-sessions__card"
        :data-current="session.current"
      >
        <div class="device-sessions__card-header">
          <div>
            <span v-if="session.current" class="device-sessions__current"
              >Это устройство</span
            >
            <h3>{{ deviceName(session.user_agent) }}</h3>
          </div>
          <YButton
            size="small"
            type="secondary"
            :disabled="busy"
            @click="chooseSession(session)"
            >Завершить сеанс</YButton
          >
        </div>
        <p class="device-sessions__agent">
          {{ session.user_agent || 'Сведения о браузере не сохранены' }}
        </p>
        <p>
          IP: {{ session.ip_address || 'Неизвестен' }} · Активность:
          {{ formatDate(session.last_seen_at) }}
        </p>
        <p>Вход: {{ formatDate(session.created_at) }}</p>
        <ul
          aria-label="Использованные продукты"
          class="device-sessions__products"
        >
          <li
            v-for="application in session.applications"
            :key="application.id"
            :title="`Первое обращение: ${formatDate(application.first_seen_at)}; последнее: ${formatDate(application.last_seen_at)}`"
          >
            {{ productName(application.id) }}
          </li>
        </ul>
        <p v-if="!session.applications.length">
          Обращений к продуктам пока нет.
        </p>
      </article>
      <p v-if="!sessions.length">Активных сеансов нет.</p>
      <YButton
        v-if="otherSessions.length"
        type="secondary"
        :disabled="busy"
        @click="chooseOthers"
        >Завершить все другие сеансы</YButton
      >
      <p>
        Завершение сеанса закрывает доступ этого устройства во всех подключённых
        продуктах.
      </p>
    </template>

    <ModalConfirm
      v-if="confirmation"
      cancel-label="Отмена"
      confirm-label="Завершить"
      standard-buttons
      :open="true"
      @unmount-close="confirmation = null"
      @unmount-confirm="confirmRevoke"
    >
      <template #title
        >Завершить
        {{
          confirmation === 'others' ? 'все другие сеансы' : 'сеанс устройства'
        }}?</template
      >
      {{
        confirmation === 'others'
          ? 'Это устройство останется подключённым.'
          : selected?.current
            ? 'Вы выйдете из аккаунта на этом устройстве.'
            : 'Для доступа с этого устройства потребуется войти заново.'
      }}
    </ModalConfirm>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import ModalConfirm from '@/UI/ModalConfirm.vue';
import { getDeviceSessions, revokeDeviceSessions } from '@/api/device-sessions';
import type { IDeviceSession } from '@/api/interface/device-sessions.interface';
import { useAuthStore } from '@/stores/auth';

const authStore = useAuthStore();
const sessions = ref<IDeviceSession[]>([]);
const loading = ref(false);
const busy = ref(false);
const error = ref('');
const confirmation = ref<'device' | 'others' | null>(null);
const selected = ref<IDeviceSession | null>(null);
const otherSessions = computed(() =>
  sessions.value.filter(session => !session.current)
);
const orderedSessions = computed(() =>
  [...sessions.value].sort((a, b) => Number(b.current) - Number(a.current))
);

/** Uses observed application ids; future connected products display their own id. */
function productName(id: string): string {
  const names: Record<string, string> = {
    erp: 'ERP',
    board: 'Проекты',
    chat: 'Чат',
    notifications: 'Уведомления',
    calendar: 'Календарь'
  };

  return names[id] || id;
}

/** Provides a short device label while keeping the original user agent visible. */
function deviceName(agent: string): string {
  const browser = /Edg\//.test(agent)
    ? 'Edge'
    : /Firefox\//.test(agent)
      ? 'Firefox'
      : /Chrome\//.test(agent)
        ? 'Chrome'
        : /Safari\//.test(agent)
          ? 'Safari'
          : 'Браузер';
  const platform = /Android/.test(agent)
    ? 'Android'
    : /iPhone|iPad/.test(agent)
      ? 'iOS'
      : /Windows/.test(agent)
        ? 'Windows'
        : /Macintosh/.test(agent)
          ? 'macOS'
          : /Linux/.test(agent)
            ? 'Linux'
            : 'Устройство';

  return `${platform} · ${browser}`;
}

/** Shows timestamps in the user's local timezone. */
function formatDate(value: string): string {
  return new Intl.DateTimeFormat('ru', {
    dateStyle: 'short',
    timeStyle: 'short'
  }).format(new Date(value));
}

/** Retries the list and discards results after an account change. */
async function loadSessions(): Promise<void> {
  const revision = authStore._sessionRevision;
  loading.value = true;
  error.value = '';

  try {
    const result = await getDeviceSessions();
    // Responses from an old account must never populate this security screen.
    if (revision === authStore._sessionRevision) sessions.value = result;
  } catch (cause) {
    if (revision === authStore._sessionRevision)
      error.value =
        cause instanceof Error
          ? cause.message
          : 'Не удалось загрузить устройства. Повторите запрос.';
  } finally {
    loading.value = false;
  }
}

/** Opens confirmation for one device, including the current device. */
function chooseSession(session: IDeviceSession): void {
  selected.value = session;
  confirmation.value = 'device';
}

/** Keeps the current session when revoking all others. */
function chooseOthers(): void {
  selected.value = null;
  confirmation.value = 'others';
}

/** Updates the list only after the server confirms revocation. */
async function confirmRevoke(): Promise<void> {
  if (busy.value) return;
  const sessionId =
    confirmation.value === 'device' ? selected.value?.id : undefined;
  const revision = authStore._sessionRevision;
  busy.value = true;
  error.value = '';

  try {
    const result = await revokeDeviceSessions(sessionId);
    if (revision !== authStore._sessionRevision) return;
    // Current-device revocation uses the same local cleanup as an ordinary logout.
    if (result.current_revoked) authStore.handleUnauthorized();
    else await loadSessions();
  } catch (cause) {
    if (revision === authStore._sessionRevision)
      error.value =
        cause instanceof Error
          ? cause.message
          : 'Не удалось завершить сеанс. Повторите запрос.';
  } finally {
    busy.value = false;
  }
}

onMounted(loadSessions);
</script>

<style scoped>
.device-sessions {
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  padding: 30px;
  background-color: var(--surface-overlay);
}
.device-sessions__header,
.device-sessions__card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}
.device-sessions h2,
.device-sessions h3 {
  margin: 0 0 8px;
}
.device-sessions p {
  margin: 8px 0;
}
.device-sessions__card {
  margin: 16px 0;
  padding: 20px;
  border: 1px solid var(--border-table);
  background: var(--surface-overlay);
  border-radius: 12px;
}
.device-sessions__current {
  display: block;
  margin-bottom: 8px;
  color: var(--text-primary);
  font-weight: 600;
}
.device-sessions__agent {
  overflow-wrap: anywhere;
  opacity: 0.75;
}
.device-sessions__products {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  list-style: none;
  padding: 0;
}
.device-sessions__products li {
  border: 1px solid var(--border-table);
  padding: 4px 10px;
  border-radius: 20px;
}
@media (max-width: 640px) {
  .device-sessions {
    padding: 20px;
  }

  .device-sessions__header,
  .device-sessions__card-header {
    align-items: flex-start;
    flex-direction: column;
  }
}
</style>
