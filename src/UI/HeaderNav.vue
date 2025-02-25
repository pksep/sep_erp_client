<template>
  <header class="header">
    <div class="logo header__logo">
      <div class="logo__cont" @click="handleClick()">
        <img class="logo__img" src="@/assets/img/logo.svg" alt="logo" />
      </div>
    </div>

    <div class="header__search">
      <YSearch :show-history="true" placeholder="Поиск" />
    </div>
    <div class="header__user-menu">
      <YButton class="header__btn-pro"> Улучшить до PRO </YButton>
      <div class="header__icon">
        <YIcon name="notification" />
      </div>
      <YUserMenu
        class="header__profile"
        v-bind="{
          user: {
            name: state.getAuth ? state.getAuth.login : '',
            role: state.getAuth?.role?.name || '',
            avatar: state.getAuth?.role?.avatar || '/src/assets/img/avatar.png'
          },
          languages: {
            items: ['en', 'ru'],
            defaultValue: i18n.global.locale.value
          },
          avatar: ''
        }"
        @click="(val: any) => transitions(val)"
        @languageSwitch="languageSwitch"
      />
    </div>
  </header>
</template>
<script setup lang="ts">
import { computed, onBeforeUnmount, reactive } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useRouter } from 'vue-router';
import i18n from '@/langs/config';

const router = useRouter();
const authStore = useAuthStore();
const state = reactive({
  clocks: new Date().toLocaleString('ru-RU'),
  date: new Date(),

  getAuth: computed(() => authStore.getAuth)
});

const handleClick = () => {
  router.push('/');
};

const emits = defineEmits(['exit']);
const transitions = (options: string): void => {
  switch (options) {
    case 'profile':
      router.push(`/employee/edit/${state.getAuth.id}`);
      break;
    case 'options':
      router.push('/settings');
      break;
    case 'exit':
      emits('exit');
      break;
  }
};

const idInterval = () =>
  setInterval(() => (state.clocks = new Date().toLocaleString('ru-RU')), 1000);
idInterval();

const languageSwitch = lang => {
  i18n.global.locale.value = lang.value;
  document.documentElement.lang = i18n.global.locale.value;
};

onBeforeUnmount(() => clearInterval(idInterval()));
</script>

<style scoped>
.header {
  width: 100vw;
  height: 68px;
  padding: 10px 25px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  position: fixed;
  top: 0;
  box-shadow: 0 4px 10px 0 rgba(0, 0, 0, 0.05);
  z-index: 8;
  background-color: #fff;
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

.logo__cont {
  display: flex;
  gap: 6.5px;
  align-items: center;
  cursor: pointer;
}

.header__search {
  max-width: 533px;
  width: 533px;
  height: 40px;
}

.header__user-menu {
  display: flex;
  align-items: center;
  gap: 30px;
}

.header__btn-pro {
  background: radial-gradient(
    1910.15% 119.88% at 3.33% 69.79%,
    rgb(119, 166, 255) 0%,
    rgb(10, 206, 210) 65.70950746536255%,
    rgb(26, 228, 182) 100%
  );
  font-weight: 700;
  font-size: 12px;
  color: #fff;
  padding: 14px 16px;
  display: flex;
  align-items: center;
  height: 40px;
  border-radius: 10px !important;
}

.header__profile {
  margin-left: -4px;
}

:deep(.switch-yui-kit-item) {
  text-transform: capitalize;
}

:deep(.header__profile .menu-yui-kit__heading .menu-yui-kit__button-icon path) {
  stroke: black;
  stroke-width: 2px;
}
</style>
