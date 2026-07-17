<template>
  <header class="header" data-testid="Header">
    <div></div>
    <div></div>
    <div class="header__user-menu" data-testid="Header-UserMenu">
      <button
        class="header__icon"
        data-testid="Header-UserMenu-Message"
        @click="goToChat"
      >
        <YIcon name="message" />
      </button>
      <button
        class="header__icon notification"
        data-testid="Header-UserMenu-Notification"
        @click="openNotificationModal"
      >
        <YIcon name="notification" />
        <span
          v-if="notificationStore.getUnreadCount > 0"
          class="notification__badge"
        >
          {{
            notificationStore.getUnreadCount > 9
              ? '9+'
              : notificationStore.getUnreadCount
          }}
        </span>
      </button>
      <YUserMenu
        class="header__profile"
        data-testid="Header-UserMenu-Block"
        v-bind="context"
        @click="(val: any) => transitions(val)"
        @language-switch="languageSwitch"
        @theme-change="themeChange"
        @unmount-qr-auth="unmountQrAuth"
      />
    </div>
  </header>

  <NotificationPushMessage
    :notifications="pushNotifications"
    :open="isNotificationPushVisible"
    @read="handleNotificationRead"
  />

  <Teleport to="body">
    <QrAuth
      data-testid="Header-QrAuth"
      :open="state.authQrModalOpen"
      :value="qrChatUrl"
      @unmount-close="() => (state.authQrModalOpen = false)"
    />
    <NotificationModal
      :open="state.notificationModalOpen"
      @close="closeNotificationModal"
    />
  </Teleport>

  <Teleport to="body">
    <DownloadChat
      data-testid="Header-DownloadChat"
      :open="state.downloadChatModalOpen"
      @unmount-close="() => (state.downloadChatModalOpen = false)"
    />
  </Teleport>
</template>
<script setup lang="ts">
import { computed, reactive, ref, watch, onMounted, onUnmounted } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useNotificationStore } from '@/stores/erp-notifications';
import { useRouter } from 'vue-router';
import i18n from '@/langs/config';
import { $tt } from '@/utils/translate';
import NotificationModal from '@/components/Notification/NotificationModal.vue';
import NotificationPushMessage from '@/components/Notification/NotificationPushMessage.vue';
import useFile from '@/extensions/file/use-file';
import QrAuth from './QrAuth/QrAuth.vue';
import DownloadChat from './DownloadChat/DownloadChat.vue';
import { MenuTypeEnum } from '@pksep/yui';
import { DEFAULT_AVATAR } from '@/utils/path';
import { showMessage } from '@/utils';
import { IS_NOTIFICATION_SERVICE_ENABLED } from '@/utils/notification-service';
import type {
  IHeaderNavThemeClasses,
  THeaderNavThemeClass,
  THeaderNavThemeStorageValue
} from '@/UI/interfaces/header-nav-theme';

const router = useRouter();
const authStore = useAuthStore();
const notificationStore = useNotificationStore();
const { getLoadFile } = useFile();
const CHAT_URL = import.meta.env.VITE_CHAT_URL;
const CHAT_SERVER_URL = import.meta.env.VITE_CHAT_SERVER_URL;
const THEME_STORAGE_KEY = 'erp-theme-color-scheme';
const isNotificationPushVisible = ref(false);
const pushNotifications = computed(
  () => notificationStore.getPushNotifications
);
const THEME_CLASSES: IHeaderNavThemeClasses = {
  dark: 'theme-dark',
  light: 'theme-light'
};

/**
 * Проверяет, что значение из localStorage является поддерживаемым классом темы.
 *
 * @param value - Значение, прочитанное из localStorage.
 */
const isThemeStorageValue = (
  value: string | null
): value is THeaderNavThemeStorageValue => {
  // Сравниваем значение только с поддерживаемыми классами темы.
  return value === THEME_CLASSES.dark || value === THEME_CLASSES.light;
};

/**
 * Возвращает класс темы по булевому состоянию темной схемы.
 *
 * @param isDarkTheme - Признак включения темной темы.
 */
const getThemeClassByState = (isDarkTheme: boolean): THeaderNavThemeClass => {
  // Выбираем класс темной или светлой темы по состоянию переключателя.
  return isDarkTheme ? THEME_CLASSES.dark : THEME_CLASSES.light;
};

/**
 * Возвращает булево состояние темной темы по классу цветовой схемы.
 *
 * @param themeClass - Класс сохраненной цветовой схемы.
 */
const getIsBlackThemeByClass = (themeClass: THeaderNavThemeClass): boolean => {
  // Темная тема активна только для класса theme-dark.
  return themeClass === THEME_CLASSES.dark;
};

/**
 * Читает сохраненную цветовую схему из localStorage.
 */
const getSavedThemeClass = (): THeaderNavThemeClass => {
  try {
    // Читаем сохраненный класс темы по ключу приложения.
    const savedThemeClass = window.localStorage.getItem(THEME_STORAGE_KEY);

    // Возвращаем сохраненную тему только если значение поддерживается.
    if (isThemeStorageValue(savedThemeClass)) return savedThemeClass;
  } catch (error) {
    // Фиксируем ошибку чтения, чтобы не ломать загрузку интерфейса.
    console.error('Ошибка чтения темы из localStorage:', error);
  }

  // По умолчанию используем светлую тему.
  return THEME_CLASSES.light;
};

/**
 * Сохраняет цветовую схему в localStorage.
 *
 * @param themeClass - Класс текущей цветовой схемы.
 */
const saveThemeClass = (themeClass: THeaderNavThemeClass): void => {
  try {
    // Записываем текущий класс темы для восстановления после перезагрузки.
    window.localStorage.setItem(THEME_STORAGE_KEY, themeClass);
  } catch (error) {
    // Фиксируем ошибку сохранения без остановки переключения темы.
    console.error('Ошибка сохранения темы в localStorage:', error);
  }
};

/**
 * Применяет класс цветовой схемы к корневому html-элементу.
 *
 * @param themeClass - Класс цветовой схемы для применения.
 */
const applyThemeClass = (themeClass: THeaderNavThemeClass): void => {
  // Получаем корневой html-элемент, где UI-kit читает класс темы.
  const rootElement = document.documentElement;

  // Удаляем оба класса, чтобы на html не осталось конфликтующей темы.
  rootElement.classList.remove(THEME_CLASSES.dark, THEME_CLASSES.light);

  // Добавляем актуальный класс цветовой схемы.
  rootElement.classList.add(themeClass);
};

const savedThemeClass = getSavedThemeClass();
const isBlackTheme = ref(getIsBlackThemeByClass(savedThemeClass));

applyThemeClass(savedThemeClass);

const buildChatUrl = (token?: string): string => {
  if (!CHAT_URL) return '';

  if (!token) return CHAT_URL;

  const url = new URL(CHAT_URL);

  url.searchParams.set('token', token);

  if (CHAT_SERVER_URL) {
    url.searchParams.set('organization', CHAT_SERVER_URL);
  }

  return url.toString();
};

const state = reactive({
  authQrModalOpen: false,
  downloadChatModalOpen: false,
  notificationModalOpen: false,
  getAuth: computed(() => authStore.getAuth),
  avatarUrl: DEFAULT_AVATAR
});

/** URL для QR-кода — обновляется при открытии модалки */
const qrChatUrl = ref(buildChatUrl(state.getAuth?.token));

/**
 * Переход в чат с проверкой и обновлением токена
 */
const goToChat = async (): Promise<void> => {
  try {
    await authStore.refreshAuth();
    const freshToken = authStore.getAuth?.token;
    const url = buildChatUrl(freshToken);
    window.open(url, '_blank');
  } catch (error) {
    showMessage('', 'Сессия истекла. Пользователь не авторизирован.', 'e');
    authStore.unAuth();
  }
};

const context = computed(() => ({
  user: {
    name: authStore.getAuth.login,
    role: authStore.getAuth.role?.name,
    avatar: state.avatarUrl
  },
  categories: [
    MenuTypeEnum.profile,
    MenuTypeEnum.qrAuth,
    MenuTypeEnum.downloadChat,
    MenuTypeEnum.theme,
    MenuTypeEnum.options,
    MenuTypeEnum.help,
    MenuTypeEnum.exit
  ],
  texts: {
    [MenuTypeEnum.profile]: $tt('userMenu.profile'),
    [MenuTypeEnum.options]: $tt('userMenu.options'),
    [MenuTypeEnum.exit]: $tt('userMenu.exit'),
    [MenuTypeEnum.qrAuth]: $tt('userMenu.qrAuth'),
    [MenuTypeEnum.downloadChat]: $tt('userMenu.downloadChat'),
    [MenuTypeEnum.theme]: $tt('userMenu.theme'),
    [MenuTypeEnum.help]: $tt('userMenu.help')
  },
  languages: {
    items: [
      { label: 'En', value: 'en' },
      { label: 'Ru', value: 'ru' }
    ],
    defaultValue: i18n.global.locale.value
  },
  isBlackTheme: isBlackTheme.value,
  closeAfterClick: true
}));

const emits = defineEmits(['exit']);
const transitions = (options: string): void => {
  switch (options) {
    case 'profile':
      router.push({ name: 'profile', params: { id: state.getAuth.id } });
      break;
    case 'help':
      window.open(
        import.meta.env.VITE_LINK_DOCS ?? 'https://docs.pksep.ru/erp_docs',
        '_blank'
      );
      break;
    case 'options':
      router.push({ name: 'settings' });
      break;
    case 'exit':
      emits('exit');
      break;
    case 'download-chat':
      unmountDownloadChat();
      break;
  }
};

const languageSwitch = (lang: typeof i18n.global.locale): void => {
  i18n.global.locale.value = lang.value;
  document.documentElement.lang = i18n.global.locale.value;
};

/**
 * Переключает цветовую схему приложения на корневом html-элементе.
 *
 * @param isDarkTheme - Признак включения темной темы из YUserMenu.
 */
const themeChange = (isDarkTheme: boolean): void => {
  // Определяем следующий класс темы по значению переключателя.
  const nextThemeClass = getThemeClassByState(isDarkTheme);

  // Обновляем флаг, который передается в YUserMenu как начальное состояние.
  isBlackTheme.value = isDarkTheme;

  // Применяем класс темы к корневому html-элементу.
  applyThemeClass(nextThemeClass);

  // Сохраняем выбранную схему для следующей загрузки страницы.
  saveThemeClass(nextThemeClass);
};

/**
 * Открытие QR-модалки с проверкой и обновлением токена
 */
const unmountQrAuth = async (): Promise<void> => {
  try {
    await authStore.refreshAuth();
    const freshToken = authStore.getAuth?.token;
    qrChatUrl.value = buildChatUrl(freshToken);
    state.authQrModalOpen = true;
  } catch (error) {
    showMessage('', 'Сессия истекла. Пользователь не авторизирован.', 'e');
    authStore.unAuth();
  }
};

const unmountDownloadChat = (): void => {
  state.downloadChatModalOpen = true;
};

const openNotificationModal = async (): Promise<void> => {
  state.notificationModalOpen = true;
  await notificationStore.loadNotifications();
};

/**
 * Скрывает push последнего websocket-уведомления
 */
const hideNotificationPush = (): void => {
  isNotificationPushVisible.value = false;
};

/**
 * Показывает push последнего websocket-уведомления
 */
const showNotificationPush = (): void => {
  isNotificationPushVisible.value = true;
};

/**
 * Отмечает уведомление прочитанным из push-режима
 */
const handleNotificationRead = async (
  notificationUuid: string
): Promise<void> => {
  await notificationStore.markRead(notificationUuid);

  // Если в пуле остались системные или более ранние несистемные уведомления, продолжаем показывать стек. Иначе скрываем push полностью.
  if (pushNotifications.value.length) {
    showNotificationPush();
    return;
  }

  hideNotificationPush();
};

const closeNotificationModal = (): void => {
  state.notificationModalOpen = false;
  notificationStore.resetPagination();
};

watch(
  () => notificationStore.getPushNotificationsKey,
  newKey => {
    if (!newKey || !pushNotifications.value.length) {
      return;
    }

    showNotificationPush();
  }
);

watch(
  () => authStore.getAuth?.image,
  async newImage => {
    state.avatarUrl = DEFAULT_AVATAR;

    if (!newImage) return;

    try {
      const fileUrl = await getLoadFile(newImage);
      if (!fileUrl) return;

      const response = await fetch(fileUrl);
      if (!response.ok) return;

      state.avatarUrl = fileUrl;
    } catch (err) {
      console.error('Error loading avatar:', err);
    }
  },
  { immediate: true }
);

watch(
  () => authStore.getAuth?.token,
  async newToken => {
    const hasAuthSession = Boolean(authStore.getAuth);

    // При выключенном сервисе уведомлений дополнительно гарантируем отсутствие сокета.
    if (!IS_NOTIFICATION_SERVICE_ENABLED) {
      notificationStore.cleanupWebSockets();
      notificationStore.clearPushNotifications();
      hideNotificationPush();
      return;
    }

    if (newToken) {
      try {
        await Promise.all([
          notificationStore.loadUnreadCount(),
          notificationStore.loadNotifications()
        ]);
      } catch (error) {
        console.error('Ошибка пересборки push-уведомлений:', error);
      }

      notificationStore.setupWebSockets();

      if (pushNotifications.value.length) {
        showNotificationPush();
        return;
      }

      hideNotificationPush();
    } else {
      // Если профиль уже есть, но токен еще не восстановился, не считаем это logout
      // и не очищаем локально сохраненный пул push-уведомлений.
      if (hasAuthSession) {
        if (pushNotifications.value.length) {
          showNotificationPush();
        }

        return;
      }

      notificationStore.cleanupWebSockets();
      notificationStore.clearPushNotifications();
      hideNotificationPush();
    }
  },
  { immediate: true }
);

onMounted(() => {
  notificationStore.initCrossTabSync();
});

onUnmounted(() => {
  hideNotificationPush();
  notificationStore.cleanupWebSockets();
});
</script>

<style scoped>
.header {
  min-width: 100vw;
  height: 60px;
  padding-block: 10px;
  display: grid;
  gap: 20px;
  grid-template-columns: 1fr repeat(2, 1.3fr);
  align-items: center;
  align-content: center;
  position: fixed;
  top: 0;
  box-shadow: 0 4px 10px 0 rgba(0, 0, 0, 0.05);
  z-index: 5;
  background-color: var(--surface-input-primary);
  transition: all 0.3s ease;
}

.logo__text {
  margin-top: 13px;
}

.logo__title {
  font-family: 'Rubic Mono One', serif;
  font-weight: 400;
  font-size: 8.6px;
  line-height: 11px;
  text-transform: uppercase;
  color: #9cbeff;
  display: block;
}

.header__user-menu {
  display: flex;
  justify-self: end;
  align-items: center;
  padding-right: 10px;
  gap: 15px;
  & :deep(.menu-yui-kit__avatar) {
    --size-avatar: 20px;
  }
}

.header__icon {
  color: var(--text-disabled);
  &.notification {
    margin-right: 5px;
    position: relative;
  }
}

.notification__badge {
  position: absolute;
  top: -4px;
  right: -4px;
  background-color: var(--link-color);
  color: white;
  font-size: 10px;
  font-weight: bold;
  min-width: 14px;
  height: 14px;
  border-radius: 7px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 4px;
  border: 1.5px solid var(--surface-overlay);
}

.header__icon:hover,
.header__icon--active {
  color: var(--text-brand);
}

.chat-button__container {
  --size-right-menu: 404px;
  --size-left-menu: 345px;
  --default-width: 90dvw;
  --default-height: 90dvh;
}

.header__chat-modal > :deep(.modal-yui-kit__modal-content) {
  width: 90vw;
  height: 90vh;
  overflow: hidden;
}

button {
  all: unset;
  cursor: pointer;
  z-index: 4;
}

@media screen and (width < 768px) {
  .header {
    grid-template-columns: 1fr 1.3fr;
  }
}

:deep(.header__profile .menu-yui-kit__avatar) {
  --size-avatar: calc(20px);
}
</style>
