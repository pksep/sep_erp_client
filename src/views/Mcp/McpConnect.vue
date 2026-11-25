<template>
  <section class="mcp-connect" aria-labelledby="mcp-connect-title">
    <h1 id="mcp-connect-title">Подключение агента к СЭП</h1>
    <p v-if="loading" role="status">Загружаем запрос подключения...</p>
    <p v-if="error" role="alert">{{ error }}</p>
    <template v-if="request">
      <p>
        <strong>{{ request.clientName }}</strong> запрашивает доступ от вашего
        имени.
      </p>
      <p>Адрес возврата: {{ request.redirectOrigin }}</p>
      <p>
        Выберите разрешения. Агент получит доступ только к данным, доступным вам
        в СЭП. Сообщения отправляются от имени ИИ-бота.
      </p>
      <fieldset :disabled="submitting">
        <legend>Разрешённые действия</legend>
        <label
          v-for="scope in request.scopes"
          :key="scope"
          class="mcp-connect__scope"
        >
          <YCheckbox
            :model-value="selected.includes(scope)"
            @update:model-value="checked => select(scope, checked)"
          />
          <span>{{ scopeNames[scope] }}</span>
        </label>
      </fieldset>
      <p>
        Агент автоматически продлевает доступ, пока действует сессия ERP.
        Подключение действует не более 30 дней и прекращается при отзыве сессии
        или доступа. Служебные ключи агенту не передаются.
      </p>
      <div class="mcp-connect__actions">
        <YButton
          :disabled="submitting || !selected.length"
          @click="decide('approve')"
          >Разрешить доступ</YButton
        >
        <YButton :disabled="submitting" @click="decide('deny')"
          >Отказать</YButton
        >
      </div>
    </template>
  </section>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';
import {
  UnifiedMcpConsentViewSchema,
  type UnifiedMcpConsentView,
  type UnifiedMcpScope
} from '@pksep/zod-shared/dist/unified-mcp';
import serverApi from '@/utils/api/server-api';

const route = useRoute();
const request = ref<UnifiedMcpConsentView>();
const selected = ref<UnifiedMcpScope[]>([]);
const loading = ref(true);
const submitting = ref(false);
const error = ref('');
const requestId =
  typeof route.query.request === 'string' &&
  /^[a-f0-9]{64}$/.test(route.query.request)
    ? route.query.request
    : '';
const scopeNames: Record<UnifiedMcpScope, string> = {
  'erp:read': 'ERP: просмотр',
  'erp:write': 'ERP: создание и изменение',
  'erp:archive': 'ERP: архивирование',
  'board:read': 'Доска: просмотр',
  'board:write': 'Доска: создание и изменение',
  'board:members': 'Доска: управление участниками',
  'board:archive': 'Доска: удаление',
  'knowledge:read': 'База знаний: просмотр',
  'knowledge:write': 'База знаний: создание и изменение',
  'knowledge:archive': 'База знаний: архивирование',
  'chat:read': 'Чат: чтение доступной переписки',
  'chat:write': 'Чат: отправка сообщений ИИ-бота',
  'chat:react': 'Чат: реакции ИИ-бота'
};

/** Изменяет только выбранное пользователем разрешение. */
function select(scope: UnifiedMcpScope, checked: boolean): void {
  selected.value = checked
    ? [...new Set([...selected.value, scope])]
    : selected.value.filter(value => value !== scope);
}

/** Получает запрос после обычного входа ERP, без токена в адресе страницы. */
async function load(): Promise<void> {
  try {
    if (window.self !== window.top)
      throw new Error('Откройте подключение в отдельной вкладке ERP');
    if (!requestId) throw new Error('Некорректный запрос подключения');
    request.value = UnifiedMcpConsentViewSchema.parse(
      await serverApi.get(`/auth/mcp/requests/${requestId}`, { parsed: true })
    );
    selected.value = [...request.value.scopes];
  } catch {
    error.value =
      'Запрос подключения истёк или недоступен. Повторите подключение из агента.';
  } finally {
    loading.value = false;
  }
}

/** Подтверждает выбранные права и возвращает агенту одноразовый код подключения. */
async function decide(decision: 'approve' | 'deny'): Promise<void> {
  if (!request.value || submitting.value) return;
  submitting.value = true;
  error.value = '';
  try {
    const result: { redirectUrl: string } = await serverApi.post(
      `/auth/mcp/requests/${requestId}`,
      { decision, scopes: selected.value, nonce: request.value.nonce },
      { parsed: true }
    );
    const url = new URL(result.redirectUrl);
    // Разрешаем возврат только на тот адрес, который пользователь видел при согласии.
    if (
      url.origin !== request.value.redirectOrigin ||
      !['https:', 'http:'].includes(url.protocol)
    )
      throw new Error('Некорректный адрес возврата');
    window.location.assign(url.href);
  } catch {
    error.value =
      'Подключение не подтверждено. Повторите подключение из агента.';
    submitting.value = false;
  }
}

onMounted(load);
</script>

<style scoped>
.mcp-connect {
  max-width: 720px;
  padding: 24px;
  margin: 0 auto;
  overflow-wrap: anywhere;
}
.mcp-connect p {
  margin: 16px 0;
}
.mcp-connect fieldset {
  border: 0;
  padding: 0;
}
.mcp-connect__scope {
  display: flex;
  gap: 12px;
  align-items: center;
  margin: 12px 0;
  cursor: pointer;
}
.mcp-connect__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}
</style>
