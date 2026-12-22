<template>
  <ModalContact
    :id="entry?.contactId"
    data-testid="ManagerContact"
    edit-on-open
    :initial-data="entry?.draft"
    :open="open"
    @close="closeContact"
    @update="savedContact"
  />
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { usePermissionsStore } from '@/stores/permissions';
import { contactPermission } from '@/utils/permissions/contact-permissions';
import { showMessage } from '@/utils';
import serverApi from '@/utils/api/server-api';
import ModalContact from './ModalContact.vue';
import type { IManagerContactEntry } from './interfaces/interface';

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();
const permissionsStore = usePermissionsStore();
const entry = ref<IManagerContactEntry | null>(null);
const open = ref(false);
let requestId = '';
let chatOrigin = '';
let readyTimer: ReturnType<typeof setInterval> | undefined;
let handoff = '';

/** Принимает только настроенный адрес чата, а не произвольный адрес из ссылки. */
function configuredChatOrigin(): string {
  const url = import.meta.env.VITE_CHAT_URL;
  if (!url) return '';
  try {
    return new URL(url, window.location.origin).origin;
  } catch {
    return '';
  }
}

/** Сообщает открывшему чату, что обычный интерфейс ЕРП готов получить данные. */
function ready(): void {
  if (!requestId || !chatOrigin || !window.opener) return;
  window.opener.postMessage(
    { type: 'sep:manager-contact:ready', requestId },
    chatOrigin
  );
}

/** Открывает штатную карточку только с действующим правом редактирования контактов. */
function showContact(data: IManagerContactEntry): void {
  if (
    !permissionsStore.canRequirement(contactPermission('view')) ||
    !permissionsStore.canRequirement(
      contactPermission(data.contactId ? 'update' : 'create')
    )
  ) {
    showMessage('', 'Нет права создавать или редактировать контакты', 'w');
    return;
  }
  entry.value = data;
  sessionStorage.setItem(`managerContact:${requestId}`, JSON.stringify(data));
  open.value = true;
}

/** Считывает входящий переход; повторная загрузка этой вкладки сохраняет выбранный контакт. */
async function prepareEntry(): Promise<void> {
  clearInterval(readyTimer);
  requestId = '';
  chatOrigin = '';
  handoff = '';
  entry.value = null;
  open.value = false;
  const token = new URLSearchParams(route.hash.slice(1)).get('managerHandoff');
  if (token && /^[0-9a-f-]{36}$/i.test(token)) {
    requestId = token;
    handoff = token;
    try {
      const result: Pick<IManagerContactEntry, 'contactId' | 'draft'> =
        await serverApi.post(
          `/contacts/manager-handoff/${token}`,
          {},
          { parsed: true }
        );
      if (handoff !== token) return;
      const userId = authStore.getAuth.id;
      const saved = readStoredEntry(token);
      showContact({
        ...result,
        contactId: result.contactId ?? saved?.contactId,
        userId
      });
    } catch (error) {
      if (handoff === token)
        showMessage(
          '',
          error instanceof Error
            ? error.message
            : 'Не удалось открыть карточку из чата',
          'e'
        );
    }
    return;
  }
  const id = route.query.managerContact;
  if (typeof id !== 'string' || !/^[0-9a-f-]{36}$/i.test(id)) return;
  const origin = configuredChatOrigin();
  if (!origin || route.query.managerOrigin !== origin) {
    showMessage('', 'Адрес чата в ссылке не соответствует настройкам СЭП', 'e');
    return;
  }
  requestId = id;
  chatOrigin = origin;
  const stored = readStoredEntry(id);
  if (stored) {
    showContact(stored);
    return;
  }
  if (!window.opener) {
    showMessage(
      '',
      'Не удалось получить данные клиента. Откройте контакт кнопкой из чата.',
      'w'
    );
    return;
  }
  ready();
  readyTimer = setInterval(ready, 1000);
}

function readStoredEntry(id: string): IManagerContactEntry | undefined {
  const key = `managerContact:${id}`;
  try {
    const stored = JSON.parse(sessionStorage.getItem(key) || 'null');
    if (stored && stored.userId === authStore.getAuth?.id) return stored;
  } catch {
    sessionStorage.removeItem(key);
  }
}
/** Принимает заполнение формы и результат привязки только от исходной вкладки чата. */
function receiveMessage(event: MessageEvent): void {
  const data = event.data;
  if (
    event.origin !== chatOrigin ||
    event.source !== window.opener ||
    !data ||
    data.requestId !== requestId
  )
    return;
  if (data.type === 'sep:manager-contact:open' && !entry.value) {
    const draft = data.draft;
    if (
      !draft ||
      typeof draft.name !== 'string' ||
      draft.name.length > 500 ||
      typeof draft.phone !== 'string' ||
      draft.phone.length > 100 ||
      typeof draft.email !== 'string' ||
      draft.email.length > 320
    )
      return;
    if (
      data.contactId !== undefined &&
      (!Number.isSafeInteger(data.contactId) || data.contactId <= 0)
    )
      return;
    clearInterval(readyTimer);
    showContact({
      contactId: data.contactId,
      draft: { name: draft.name, phone: draft.phone, email: draft.email },
      userId: authStore.getAuth.id
    });
  } else if (data.type === 'sep:manager-contact:linked') {
    showMessage('', 'Контакт связан с обращением в чате', 's');
    sessionStorage.removeItem(`managerContact:${requestId}`);
  } else if (data.type === 'sep:manager-contact:link-error') {
    showMessage(
      '',
      typeof data.message === 'string'
        ? data.message
        : 'Связь с обращением не завершена',
      'w'
    );
  }
}

/** Передаёт id только после успешного сохранения стандартной формы. */
async function savedContact(contact: { id: number }): Promise<void> {
  if (!Number.isSafeInteger(contact.id) || contact.id <= 0 || !entry.value)
    return;
  // Повторная загрузка больше не должна открывать создание того же контакта.
  entry.value.contactId = contact.id;
  sessionStorage.setItem(
    `managerContact:${requestId}`,
    JSON.stringify(entry.value)
  );
  if (handoff) {
    const token = handoff;
    try {
      const result = await serverApi.post(
        `/contacts/manager-handoff/${token}`,
        { contactId: contact.id },
        { parsed: true }
      );
      if (handoff === token) {
        showMessage(
          '',
          result?.linked === false
            ? 'Контакт сохранён'
            : 'Контакт сохранён. Связь с обращением обновляется.',
          's'
        );
      }
    } catch (error) {
      if (handoff === token)
        showMessage(
          '',
          error instanceof Error
            ? error.message
            : 'Не удалось связать контакт с обращением',
          'w'
        );
    }
    return;
  }
  if (window.opener && !window.opener.closed) {
    window.opener.postMessage(
      { type: 'sep:manager-contact:saved', requestId, contactId: contact.id },
      chatOrigin
    );
  } else {
    showMessage(
      '',
      'Контакт сохранён. Откройте его из чата, чтобы завершить связь с обращением.',
      'w'
    );
  }
}

/** Закрывает окно, сохраняя обычные фильтры и страницу ЕРП. */
function closeContact(): void {
  open.value = false;
  const hadHandoff = Boolean(handoff);
  handoff = '';
  const query = { ...route.query };
  delete query.managerContact;
  delete query.managerOrigin;
  void router.replace({ query, hash: hadHandoff ? '' : route.hash });
}

watch([() => route.query.managerContact, () => route.hash], () => {
  void prepareEntry();
});
onMounted(() => {
  window.addEventListener('message', receiveMessage);
  void prepareEntry();
});
onUnmounted(() => {
  clearInterval(readyTimer);
  window.removeEventListener('message', receiveMessage);
});
</script>
