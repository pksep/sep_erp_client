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

/** Принимает только настроенный адрес чата, а не произвольный адрес из ссылки. */
function configuredChatOrigin(): string {
  try {
    return new URL(import.meta.env.VITE_CHAT_URL, window.location.origin)
      .origin;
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
function prepareEntry(): void {
  clearInterval(readyTimer);
  const id = route.query.managerContact;
  if (typeof id !== 'string' || !/^[0-9a-f-]{36}$/i.test(id)) return;
  const origin = configuredChatOrigin();
  if (!origin || route.query.managerOrigin !== origin) {
    showMessage('', 'Адрес чата в ссылке не соответствует настройкам СЭП', 'e');
    return;
  }
  requestId = id;
  chatOrigin = origin;
  entry.value = null;
  open.value = false;
  try {
    const stored = JSON.parse(
      sessionStorage.getItem(`managerContact:${id}`) || 'null'
    );
    if (stored && stored.userId === authStore.getAuth?.id) {
      showContact(stored);
      return;
    }
  } catch {
    sessionStorage.removeItem(`managerContact:${id}`);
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
function savedContact(contact: { id: number }): void {
  if (!Number.isSafeInteger(contact.id) || contact.id <= 0 || !entry.value)
    return;
  // Повторная загрузка больше не должна открывать создание того же контакта.
  entry.value.contactId = contact.id;
  sessionStorage.setItem(
    `managerContact:${requestId}`,
    JSON.stringify(entry.value)
  );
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
  const query = { ...route.query };
  delete query.managerContact;
  delete query.managerOrigin;
  void router.replace({ query });
}

watch(() => route.query.managerContact, prepareEntry);
onMounted(() => {
  window.addEventListener('message', receiveMessage);
  prepareEntry();
});
onUnmounted(() => {
  clearInterval(readyTimer);
  window.removeEventListener('message', receiveMessage);
});
</script>
