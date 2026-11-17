<template>
  <section
    aria-labelledby="device-sessions-title"
    class="device-sessions"
    data-testid="DeviceSessions"
  >
    <header class="device-sessions__header">
      <div class="device-sessions__header-info">
        <div id="device-sessions-title" class="device-sessions__header-title">
          Центр авторизации
        </div>

        <div class="device-sessions__header-text">
          Здесь отображаются устройства и приложения, в которых выполнен вход в
          ваш аккаунт.
        </div>
      </div>

      <YButton
        v-if="orderedSessions.length"
        size="small"
        type="outline"
        :disabled="busy"
        @click="chooseOthers"
      >
        Завершить все сеансы
      </YButton>
    </header>

    <div class="device-sessions__warning">
      <YIcon
        class="device-sessions__warning-icon"
        height="16"
        name="warning"
        width="16"
      />

      <div class="device-sessions__warning-text">
        Если устройство вам незнакомо, завершите его сеанс и измените пароль для
        защиты аккаунта.
      </div>
    </div>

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
          <div class="device-sessions__card-left">
            <div class="device-sessions__card-icon-wrapper">
              <YIcon
                class="device-sessions__icon"
                height="20"
                width="20"
                :name="deviceIcon(session.user_agent)"
              />
            </div>

            <div class="device-sessions__card-header-info">
              <div class="device-sessions__card-label">
                {{ deviceName(session.user_agent) }}
              </div>

              <div v-if="session.current" class="device-sessions__card-current">
                Текущее устройство
              </div>
            </div>
          </div>

          <YButton
            size="small"
            type="outline"
            :disabled="busy"
            @click="chooseSession(session)"
          >
            Завершить сеанс
          </YButton>
        </div>

        <div class="device-sessions__info">
          <p class="device-sessions__agent">
            <span class="device-sessions__attribute">Браузер:</span>
            {{ session.user_agent || 'Сведения о браузере не сохранены' }}
          </p>

          <p>
            <span class="device-sessions__attribute">IP:</span>
            {{ session.ip_address || 'Неизвестен' }}
          </p>

          <p>
            <span class="device-sessions__attribute">Вход:</span>
            {{ formatDate(session.created_at) }}
          </p>

          <p>
            <span class="device-sessions__attribute"
              >Последняя активность:
            </span>
            {{ formatDate(session.last_seen_at) }}
          </p>
        </div>

        <ul
          aria-label="Использованные продукты"
          class="device-sessions__products"
        >
          <li
            v-for="application in session.applications"
            :key="application.id"
            class="device-sessions__service"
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
    </template>

    <ModalConfirm
      cancel-label="Отмена"
      confirm-label="Завершить"
      standard-buttons
      :open="Boolean(confirmation)"
      @unmount-close="confirmation = null"
      @unmount-confirm="confirmRevoke"
    >
      <template #title>Завершить сеанс</template>

      <template #default>
        Вы уверены, что хотите завершить сеанс с этого устройства? После
        завершения сеанса потребуется повторно войти в аккаунт на этом
        устройстве.
      </template>
    </ModalConfirm>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { IconNameEnum } from '@pksep/yui';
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

/** Selects the existing phone or computer icon from the saved user agent. */
function deviceIcon(agent: string): IconNameEnum {
  // Mobile phones and tablets use the phone icon; unknown devices keep the computer icon.
  return /Android|iPhone|iPad|iPod|Windows Phone|Mobile/i.test(agent)
    ? IconNameEnum.phone
    : IconNameEnum.computer;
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

  display: flex;
  flex-direction: column;
  gap: 15px;

  border-radius: 5px;
}

.device-sessions__header,
.device-sessions__card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.device-sessions__header-info {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.device-sessions__card-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.device-sessions__header-title {
  font-size: 20px;
}

.device-sessions__header-text {
  font-size: 14px;
}

.device-sessions__card {
  padding: 20px;
  border: 0.5px solid var(--border-table);
  background-color: var(--surface-input-primary);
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
}

.device-sessions__info {
  padding-top: 15px;
  display: flex;
  flex-direction: column;
  gap: 10px;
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

.device-sessions__warning {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: var(--text-secondary);
}

.device-sessions__warning-icon {
  color: var(--text-brand);
}

.device-sessions__card-icon-wrapper {
  --w: 30px;
  background-color: var(--action-disabled-bg);
  border-radius: 50%;

  width: var(--w);
  height: var(--w);

  display: flex;
  justify-content: center;
  align-items: center;
}

.device-sessions__card-label {
  font-size: 16px;
  font-weight: 700;
}

.device-sessions__card-current {
  color: var(--text-brand);
}

.device-sessions__attribute {
  color: var(--text-brand);
}

.device-sessions__service {
  background-color: var(--surface-overlay);
  border: 1px solid var(--border-table);
  font-size: 14px;
  height: 33px;
  display: flex;
  align-items: center;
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
