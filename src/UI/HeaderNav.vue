<template>
  <header class="header" data-testid="Header">
    <div></div>
    <HeaderSearch />
    <div class="header__user-menu" data-testid="Header-UserMenu">
      <button
        data-testid="Header-UserMenu-Message"
        :class="[
          `header__icon relative`,
          { 'header__icon--active': state.open }
        ]"
        @click="openModal"
      >
        <div v-if="state.notificationCount > 0" class="badge-count">
          {{ state.notificationCount >= 10 ? '9+' : state.notificationCount }}
        </div>

        <YIcon name="message" />
      </button>
      <div
        class="header__icon notification"
        data-testid="Header-UserMenu-Notification"
      >
        <YIcon name="notification" />
      </div>
      <YUserMenu
        class="header__profile"
        data-testid="Header-UserMenu-Block"
        v-bind="context"
        @click="(val: any) => transitions(val)"
        @language-switch="languageSwitch"
        @unmount-qr-auth="unmountQrAuth"
      />
    </div>
  </header>
  <Teleport to="body">
    <YDialog
      class="header__chat-modal"
      position="center"
      :open="state.open"
      @close="closeModal"
    >
      <!-- eslint-disable-next-line vue/html-self-closing-->
      <chat-container
        class="chat-button__container"
        :config.prop="config"
        :token.prop="state.getAuth.token"
        @unmount-notification-count="updateNotificationCount"
      ></chat-container>
    </YDialog>
    <QrAuth
      data-testid="Header-QrAuth"
      :open="state.authQrModalOpen"
      @unmount-close="() => (state.authQrModalOpen = false)"
    />
  </Teleport>
</template>
<script setup lang="ts">
import { computed, reactive, watch } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useRouter } from 'vue-router';
import i18n from '@/langs/config';
import { $tt } from '@/utils/translate';
import HeaderSearch from '@/UI/HeaderSearch.vue';
import useFile from '@/extensions/file/use-file';
import QrAuth from './QrAuth/QrAuth.vue';
import '@pksep/chat-core';
import { MenuTypeEnum } from '@pksep/yui';

const router = useRouter();
const authStore = useAuthStore();
const { getLoadFile } = useFile();

const state = reactive({
  open: false,
  authQrModalOpen: false,
  getAuth: computed(() => authStore.getAuth),
  notificationCount: null
});

const config = computed(() => {
  const env = import.meta.env;
  const chatConfig: Record<string, string | undefined> = {};

  for (const key in env) {
    if (key.startsWith('VITE_CHAT_')) {
      const cleanKey = key.replace(/^VITE_/, '');

      chatConfig[cleanKey] = env[key];
    }
  }

  return chatConfig;
});

const openModal = () => {
  state.open = true;
};

const closeModal = () => {
  state.open = false;
};

const updateNotificationCount = (ev: CustomEvent<unknown>) => {
  state.notificationCount = ev.detail[0] || 0;
};

const context = computed(() => ({
  user: {
    name: authStore.getAuth.login,
    role: authStore.getAuth.role?.name,
    avatar: '/img/avatar.svg'
  },
  categories: [
    MenuTypeEnum.profile,
    MenuTypeEnum.qrAuth,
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
        import.meta.env.VITE_LINK_DOCS ?? 'https://pksep.github.io/erp_docs',
        '_blank'
      );
      break;
    case 'options':
      router.push({ name: 'settings' });
      break;
    case 'exit':
      emits('exit');
      break;
  }
};

const languageSwitch = (lang: typeof i18n.global.locale): void => {
  i18n.global.locale.value = lang.value;
  document.documentElement.lang = i18n.global.locale.value;
};

const unmountQrAuth = (): void => {
  state.authQrModalOpen = true;
};

watch(
  () => authStore.getAuth,
  async () => {
    if (authStore.getAuth.image) {
      try {
        const res = await getLoadFile(authStore.getAuth.image);
        if (res && res.url) {
          try {
            const response = await fetch(res.url);
            if (response.ok) {
              context.value.user.avatar = res.url;
            } else {
              context.value.user.avatar = '/img/avatar.svg';
            }
          } catch (fetchError) {
            console.error('Error fetching avatar:', fetchError);
            context.value.user.avatar = '/img/avatar.svg';
          }
        } else {
          context.value.user.avatar = '/img/avatar.svg';
        }
      } catch (error) {
        console.error('Error loading avatar:', error);
        context.value.user.avatar = '/img/avatar.svg';
      }
    } else {
      context.value.user.avatar = '/img/avatar.svg';
    }
  },
  { immediate: true }
);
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
  background-color: var(--white);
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
  position: relative;
  color: var(--grey4);
  &.notification {
    margin-right: 5px;
  }

  & .badge-count {
    position: absolute;
    font-size: 12px;
    color: var(--white);
    height: 18px;
    min-width: 18px;
    text-align: center;
    border-radius: 100px;
    line-height: 19px;
    background-color: var(--blue4);
    padding-inline: 5px;
    right: -7px;
    top: -4px;
  }
}

.header__icon:hover,
.header__icon--active {
  color: var(--primary-color);
}

.chat-button__container {
  width: 100%;
  --size-right-menu: 404px;
  --size-left-menu: 345px;
  --default-height: 90dvh;
}

.header__chat-modal {
  width: 90dvw;

  & > :deep(.dialog-yui-kit__dialog-content) {
    padding: 0 !important;
  }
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
