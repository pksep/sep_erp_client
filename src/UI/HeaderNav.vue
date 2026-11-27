<template>
  <header
    class="header"
    data-testid="Header"
    data-tour-id="AppHeader"
    :class="{ 'header--mini-app': miniApp }"
  >
    <div v-if="!miniApp"></div>
    <div v-if="!miniApp"></div>
    <div
      class="header__user-menu"
      data-testid="Header-UserMenu"
      @click.capture="blockRestrictedUserMenuItem"
    >
      <button
        v-if="!miniApp"
        class="header__icon"
        data-testid="Header-UserMenu-Message"
        @click="goToChat"
      >
        <YIcon name="message" />
      </button>
      <button
        v-if="!miniApp"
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
      <button
        v-if="!miniApp"
        class="header__icon header__downloads"
        data-testid="Header-UserMenu-Downloads"
        :aria-expanded="downloads.isOpen"
        :aria-label="`Загрузки: ${downloads.unreadCount} новых готовых файлов`"
        @click="openDownloads"
      >
        <DownloadProgress
          v-if="downloads.isBusy"
          :percent="downloads.currentDownloadProgress"
        />
        <YIcon v-else name="download" :height="24" :width="24" />
        <span
          v-if="downloads.unreadCount > 0"
          class="notification__badge header__downloads-badge"
          >{{ downloads.unreadCount > 9 ? '9+' : downloads.unreadCount }}</span
        >
      </button>
      <YUserMenu
        class="header__profile"
        data-testid="Header-UserMenu-Block"
        :class="{
          'header__profile--profile-disabled': !canViewProfile
        }"
        v-bind="context"
        @click="transitions"
        @language-switch="languageSwitch"
        @theme-change="themeChange"
        @unmount-qr-auth="unmountQrAuth"
      />
    </div>
  </header>

  <NotificationPushMessage
    v-if="!miniApp"
    :notifications="pushNotifications"
    :open="
      isNotificationPushVisible || taskActivity.pushNotifications.length > 0
    "
    :task-notifications="taskActivity.pushNotifications"
    @read="handleNotificationRead"
  />

  <Teleport to="body">
    <DownloadsPanel v-if="!miniApp" />
    <QrAuth
      v-if="!miniApp"
      data-testid="Header-QrAuth"
      :open="state.authQrModalOpen"
      :value="qrChatUrl"
      @unmount-close="() => (state.authQrModalOpen = false)"
    />
    <NotificationModal
      v-if="!miniApp"
      :open="state.notificationModalOpen"
      @close="closeNotificationModal"
    />
  </Teleport>

  <Teleport to="body">
    <DownloadChat
      v-if="!miniApp"
      data-testid="Header-DownloadChat"
      :open="state.downloadChatModalOpen"
      @unmount-close="() => (state.downloadChatModalOpen = false)"
    />
  </Teleport>
</template>
<script setup lang="ts">
import {
  computed,
  reactive,
  ref,
  toRef,
  watch,
  onMounted,
  onUnmounted
} from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useNotificationStore } from '@/stores/erp-notifications';
import { useTaskActivityStore } from '@/stores/task-activity';
import { useThemeStore } from '@/stores/theme';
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
import { usePermissionsStore } from '@/stores/permissions';
import { ACCOUNT_PROFILE_VIEW_PERMISSION } from '@/utils/permissions/permission-policies';
import { useExcelDownloadsStore } from '@/stores/excel-downloads';
import DownloadsPanel from '@/components/Downloads/DownloadsPanel.vue';
import DownloadProgress from '@/components/Downloads/DownloadProgress.vue';
import type { IQrLoginCodeResponse } from './QrAuth/interfaces/interfaces';
import { isHttpError, isUnauthorizedError } from '@pksep/reqi';
import { getSafeApiErrorMessage } from '@/utils/api/api-error-message';

const props = defineProps({ miniApp: Boolean });

const router = useRouter();
const authStore = useAuthStore();
const permissionsStore = usePermissionsStore();
const notificationStore = useNotificationStore();
const taskActivity = useTaskActivityStore();
const themeStore = useThemeStore();
const downloads = useExcelDownloadsStore();

/** Не накладываем две правые панели друг на друга. */
const openDownloads = (): void => {
  closeNotificationModal();
  void downloads.open();
};

if (!props.miniApp) {
  watch(
    () => authStore.getAuth?.id,
    id => downloads.setUser(id || null),
    { immediate: true }
  );
}
const { getLoadFile } = useFile();
const CHAT_URL = import.meta.env.VITE_CHAT_URL;
const CHAT_SERVER_URL = import.meta.env.VITE_CHAT_SERVER_URL;
const isNotificationPushVisible = ref(false);
const pushNotifications = computed(
  () => notificationStore.getPushNotifications
);
const canViewProfile = computed(() =>
  permissionsStore.canRequirement(ACCOUNT_PROFILE_VIEW_PERMISSION)
);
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

/** В QR передаём только одноразовый код; обычная кнопка чата сохраняет свой URL. */
const qrChatUrl = ref('');

let qrRefreshTimer: ReturnType<typeof setTimeout> | undefined;
let qrRequestRevision = 0;
let isQrOpening = false;
let isQrDisposed = false;

/** Отменяет обновление QR после закрытия окна или смены страницы. */
const cancelQrRefresh = (): void => {
  // Поздний ответ не должен вернуть QR или запустить таймер закрытого окна.
  qrRequestRevision += 1;
  clearTimeout(qrRefreshTimer);
  qrRefreshTimer = undefined;
};

/** Получает новый короткий код и планирует его замену до истечения срока. */
const loadQrLoginCode = async (): Promise<boolean> => {
  // Обновление сессии могло завершиться уже после ухода со страницы.
  if (isQrDisposed) return false;

  cancelQrRefresh();

  const revision = qrRequestRevision;
  const sessionRevision = authStore._sessionRevision;
  const organization = CHAT_SERVER_URL
    ? new URL(CHAT_SERVER_URL)
        .toString()
        .replace(/\/+$/, '')
        .replace(/\/api$/, '')
    : '';

  if (!organization) throw new Error('Не настроен адрес сервера чата');

  // Сервер чата проверяет уже существующий ERP-токен своим штатным guard.
  const token: unknown = authStore.getAuth?.token;

  if (typeof token !== 'string' || !token)
    throw new Error('Нет действующей сессии');

  let result: IQrLoginCodeResponse;

  try {
    const response = await fetch(`${organization}/api/v2/auth/qr`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(10_000)
    });

    if (!response.ok) throw new Error('Не удалось создать QR-код');

    const data: unknown = await response.json();

    if (
      !data ||
      typeof data !== 'object' ||
      !('code' in data) ||
      typeof data.code !== 'string' ||
      !('expires_at' in data) ||
      typeof data.expires_at !== 'string'
    )
      throw new Error('Некорректный ответ выдачи QR-кода');

    result = { code: data.code, expires_at: data.expires_at };
  } catch (error) {
    // Ошибка отменённого запроса не должна закрывать уже заново открытый QR.
    if (
      revision !== qrRequestRevision ||
      sessionRevision !== authStore._sessionRevision
    )
      return false;

    throw error;
  }

  if (
    revision !== qrRequestRevision ||
    sessionRevision !== authStore._sessionRevision ||
    !authStore.getAuth
  )
    return false;

  const expiresAt = Date.parse(result.expires_at);

  if (
    !/^[A-Za-z0-9_-]{22}$/.test(result.code) ||
    !Number.isFinite(expiresAt) ||
    expiresAt <= Date.now() + 10_000
  ) {
    throw new Error('Не удалось получить действующий QR-код');
  }

  const url = new URL(`${organization}/api/v2/q`);

  // Fragment не попадает в HTTP-журналы и сохраняется при переходе к веб-чату.
  url.hash = `qr=${result.code}`;
  qrChatUrl.value = url.toString();
  qrRefreshTimer = setTimeout(
    refreshQrLoginCode,
    expiresAt - Date.now() - 10_000
  );

  return true;
};

/** Обновляет открытый QR; при сбое убирает код, который скоро станет недействительным. */
const refreshQrLoginCode = async (): Promise<void> => {
  if (isQrDisposed || !state.authQrModalOpen) return;

  const revision = qrRequestRevision;
  const sessionRevision = authStore._sessionRevision;

  try {
    // Таймер QR может пережить срок access-токена ERP, поэтому обновляем его штатно.
    try {
      await authStore.refreshAuth();
    } catch (error) {
      if (
        revision !== qrRequestRevision ||
        sessionRevision !== authStore._sessionRevision
      )
        return;

      throw error;
    }

    // Закрытие или повторное открытие окна отменяет незавершённое обновление.
    if (
      isQrDisposed ||
      !state.authQrModalOpen ||
      revision !== qrRequestRevision ||
      sessionRevision !== authStore._sessionRevision ||
      !authStore.getAuth
    )
      return;

    await loadQrLoginCode();
  } catch {
    if (
      isQrDisposed ||
      !state.authQrModalOpen ||
      sessionRevision !== authStore._sessionRevision
    )
      return;

    state.authQrModalOpen = false;
    showMessage('', 'Не удалось обновить QR-код. Откройте его ещё раз.', 'e');
  }
};

/** Не сохраняет таймер закрытого окна авторизации. */
const handleQrModalVisibility = (isOpen: boolean): void => {
  if (!isOpen) cancelQrRefresh();
};

watch(toRef(state, 'authQrModalOpen'), handleQrModalVisibility);

/** Убирает QR прежнего аккаунта и отменяет его поздние ответы при смене сессии. */
const handleQrSessionChange = (): void => {
  state.authQrModalOpen = false;
  qrChatUrl.value = '';
  cancelQrRefresh();
};

watch(() => authStore._sessionRevision, handleQrSessionChange);

/**
 * Переход в чат с проверкой и обновлением токена
 */
const goToChat = async (): Promise<void> => {
  const revision = authStore._sessionRevision;

  try {
    await authStore.refreshAuth();

    // Ответ старого входа не открывает чат с токеном нового аккаунта.
    if (revision !== authStore._sessionRevision || !authStore.getAuth) return;

    const freshToken = authStore.getAuth?.token;
    const url = buildChatUrl(freshToken);
    window.open(url, '_blank');
  } catch (error) {
    // Только auth store завершает сессию при подтверждённом отказе refresh.
    if (isUnauthorizedError(error) || revision !== authStore._sessionRevision)
      return;

    showMessage(
      '',
      getSafeApiErrorMessage(isHttpError(error) ? error.status : 0, '', error),
      'e'
    );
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
    ...(!props.miniApp ? [MenuTypeEnum.qrAuth, MenuTypeEnum.downloadChat] : []),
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
  isBlackTheme: themeStore.isDarkTheme,
  closeAfterClick: true
}));

const emits = defineEmits(['exit']);
/** Выполняет действие выбранного пункта пользовательского меню. */
const transitions = (options: MenuTypeEnum): void => {
  switch (options) {
    case MenuTypeEnum.profile:
      // Дублируем DOM-блокировку перед программным переходом в личный кабинет.
      if (!canViewProfile.value) return;

      router.push({ name: 'profile', params: { id: state.getAuth.id } });
      break;
    case MenuTypeEnum.help:
      window.open(
        import.meta.env.VITE_LINK_DOCS ?? 'https://docs.pksep.ru/erp_docs',
        '_blank'
      );
      break;
    case MenuTypeEnum.options:
      router.push({ name: 'settings' });
      break;
    case MenuTypeEnum.exit:
      emits('exit');
      break;
    case MenuTypeEnum.downloadChat:
      unmountDownloadChat();
      break;
  }
};

/** Блокирует клик по пункту «Профиль» до обработчика компонента YUserMenu. */
const blockRestrictedUserMenuItem = (event: MouseEvent): void => {
  // При наличии права пользовательское меню работает без вмешательства.
  if (canViewProfile.value) return;

  const target = event.target;
  // Нестандартная цель события не относится к DOM-пунктам меню.
  if (!(target instanceof Element)) return;

  const profileMenu = target.closest('.header__profile');
  const selectedItem = target.closest('.list-yui-kit__item');
  // Профиль всегда является первым пунктом переданных категорий YUserMenu.
  const profileItem = profileMenu?.querySelector('.list-yui-kit__item');

  if (!selectedItem || selectedItem !== profileItem) return;

  // Запрещённый пункт не закрывает меню и не отправляет событие перехода.
  event.preventDefault();
  event.stopPropagation();
  event.stopImmediatePropagation();
};

const languageSwitch = (lang: typeof i18n.global.locale): void => {
  i18n.global.locale.value = lang.value;
  document.documentElement.lang = i18n.global.locale.value;
};

/**
 * Передает новое состояние цветовой схемы в store темы.
 *
 * @param isDarkTheme - Признак включения темной темы из YUserMenu.
 */
const themeChange = (isDarkTheme: boolean): void => {
  // Централизованно обновляем состояние, DOM-класс и сохраненное значение темы.
  themeStore.setTheme(isDarkTheme);
};

/**
 * Открытие QR-модалки с проверкой и обновлением токена
 */
const unmountQrAuth = async (): Promise<void> => {
  if (isQrOpening) return;

  isQrOpening = true;
  const revision = authStore._sessionRevision;

  try {
    await authStore.refreshAuth();

    // Поздний ответ не показывает QR другого аккаунта после смены входа.
    if (
      isQrDisposed ||
      revision !== authStore._sessionRevision ||
      !authStore.getAuth
    )
      return;

    // Ошибка выдачи QR не должна завершать действующий сеанс ERP.
    if (await loadQrLoginCode()) state.authQrModalOpen = true;
  } catch (error) {
    if (
      isQrDisposed ||
      isUnauthorizedError(error) ||
      revision !== authStore._sessionRevision
    )
      return;

    showMessage(
      '',
      getSafeApiErrorMessage(isHttpError(error) ? error.status : 0, '', error),
      'e'
    );
  } finally {
    isQrOpening = false;
  }
};

const unmountDownloadChat = (): void => {
  state.downloadChatModalOpen = true;
};

const openNotificationModal = async (): Promise<void> => {
  downloads.isOpen = false;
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
    if (props.miniApp || !newKey || !pushNotifications.value.length) {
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
    if (props.miniApp) return;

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
  if (!props.miniApp) notificationStore.initCrossTabSync();
});

onUnmounted(() => {
  isQrDisposed = true;
  cancelQrRefresh();
  if (props.miniApp) return;

  downloads.setUser(null);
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
  z-index: 10;
  background-color: var(--surface-input-primary);
  transition: all 0.3s ease;
}

.logo__text {
  margin-top: 13px;
}

.header.header--mini-app {
  position: sticky;
  display: flex;
  justify-content: flex-end;
  min-width: 0;
  width: 100%;
  box-sizing: border-box;
}

.logo__title {
  font-family: var(--font-family);
  font-weight: 400;
  font-size: 8.6px;
  line-height: 11px;
  text-transform: uppercase;
  color: var(--border-hover);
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
    position: relative;
  }
}

.notification__badge {
  position: absolute;
  top: -4px;
  right: -4px;
  background-color: var(--text-link);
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

.header__downloads {
  position: relative;
  display: flex;
  width: 24px;
  height: 24px;
}
.header__downloads:focus-visible {
  outline: 2px solid var(--text-link, #407bff);
  outline-offset: 4px;
}

.header__icon:hover {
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

:deep(.header__profile--profile-disabled .list-yui-kit__item:first-child),
:deep(
    .header__profile--profile-disabled .list-yui-kit__item:first-child:hover
  ) {
  color: var(--text-disabled);
  background-color: transparent;
  cursor: not-allowed;
}

:deep(
    .header__profile--profile-disabled
      .list-yui-kit__item:first-child
      svg.icon-yui-kit
  ),
:deep(
    .header__profile--profile-disabled
      .list-yui-kit__item:first-child:hover
      svg.icon-yui-kit
  ) {
  color: var(--text-disabled);
}
</style>
