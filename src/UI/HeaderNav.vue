<template>
  <header class="header" data-testid="Header">
    <div></div>
    <HeaderSearch />
    <div class="header__user-menu" data-testid="Header-UserMenu">
      <YButton type="ghost" size="small" data-testid="Header-UserMenu-Chat">
        <YIcon name="message" />
      </YButton>
      <div
        data-testid="Header-UserMenu-Notification"
        v-if="false"
        class="header__icon"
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
    <QrAuth
      :open="state.authQrModalOpen"
      @unmount-close="() => (state.authQrModalOpen = false)"
      data-testid="Header-QrAuth"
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
import { MenuTypeEnum } from 'sep-yui';

const router = useRouter();
const authStore = useAuthStore();
const { getLoadFile } = useFile();

const state = reactive({
  date: new Date(),
  avatar: null,
  authQrModalOpen: false,
  getAuth: computed(() => authStore.getAuth)
});

const context = computed(() => ({
  user: {
    name: authStore.getAuth.login,
    role: authStore.getAuth.role?.name,
    avatar: state.avatar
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
    case 'options':
      router.push({ name: 'settings' });
      break;
    case 'exit':
      emits('exit');
      break;
  }
};

const languageSwitch = lang => {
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
      const res = await getLoadFile(authStore.getAuth.image);
      state.avatar = res.url;
    }

    if (!state.avatar) {
      state.avatar = '/img/avatar.svg';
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
  gap: 30px;
}

button.button-yui-kit.header__btn-pro {
  background: var(--gradient1);
  font-weight: 700;
  font-size: 12px;
  color: #fff;
  padding: 14px 16px;
  display: flex;
  align-items: center;
  height: 40px;
  border-radius: 10px;
}

:deep(.switch-yui-kit-item) {
  text-transform: capitalize;
}

:deep(.header__profile .menu-yui-kit__heading .menu-yui-kit__button-icon path) {
  stroke: black;
  stroke-width: 2px;
}

@media (max-width: 767px) {
  .header {
    grid-template-columns: 1fr 1.3fr;
  }
}
</style>
