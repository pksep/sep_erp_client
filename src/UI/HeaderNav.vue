<template>
  <div class="header-nav" :data-testid="props.dataTestid">
    <div class="logo-block" data-testid="HeaderNav-HeaderNav-LogoBlock">
      <img
        src="@/assets/logo2.png"
        alt="logo"
        class="logo-po"
        data-testid="HeaderNav-LogoBlock-Image"
      />
      <div
        class="name_sep_conteiner"
        data-testid="HeaderNav-LogoBlock-Container"
      >
        <span class="title-logo" data-testid="HeaderNav-LogoBlock-System"
          >Система</span
        >
        <span class="title-logo" data-testid="HeaderNav-LogoBlock-Effective"
          >Эффективного</span
        >
        <span class="title-logo" data-testid="HeaderNav-LogoBlock-Production"
          >Производства</span
        >
      </div>
    </div>
    <div class="clock" data-testid="HeaderNav-Clock">
      <DatePicker
        v-model="state.date"
        color="gray"
        data-testid="HeaderNav-Clock-DatePicker"
      >
        <template v-slot="{ inputEvents }">
          <span
            class="data"
            v-on="inputEvents"
            data-testid="HeaderNav-Clock-Clocks"
            >{{ state.clocks }}</span
          >
        </template>
      </DatePicker>
    </div>
    <div class="profile" data-testid="HeaderNav-Profile">
      <div @click="$router.push('/')" data-testid="HeaderNav-Profile-Router">
        <unicon
          name="user"
          fill="white"
          data-testid="HeaderNav-Profile-UserIcon"
        />
        <p
          style="padding-right: 15px; padding-left: 10px"
          data-testid="HeaderNav-Profile-Right"
        >
          <span class="initial" data-testid="HeaderNav-Profile-Initial">
            {{ state.getAuth ? state.getAuth.login : '' }}
            <span
              class="status_online_circle tooltip"
              data-testid="HeaderNav-Profile-Tooltip"
            >
              <span
                class="tooltiptext"
                data-testid="HeaderNav-Profile-TooltipText"
                >Сотрудник в системе</span
              >
            </span>
          </span>
          <span class="role" npo-copy data-testid="HeaderNav-Auth-RoleName">
            {{ state.getAuth?.role?.name || '' }}
          </span>
        </p>
      </div>
      <a @click="emits('exit')" data-testid="HeaderNav-Link-Exit">
        <unicon
          name="power"
          fill="white"
          data-testid="HeaderNav-Link-ExitIcon"
        />
      </a>
    </div>
    <router-link to="/settings" data-testid="HeaderNav-Link-Settings">
      <span class="setting-po" data-testid="HeaderNav-Link-SettingsSpan">
        <unicon name="setting" fill="white" data-testid="HeaderNav-Link-Icon" />
      </span>
    </router-link>
  </div>
</template>
<script setup lang="ts">
import { computed, onBeforeUnmount, reactive } from 'vue';
import { useAuthStore } from '@/stores/auth';
import type { IDataTestidProp } from '@/utils/types/types';

const props = defineProps<IDataTestidProp>();

const authStore = useAuthStore();
const state = reactive({
  clocks: new Date().toLocaleString('ru-RU'),
  date: new Date(),

  getAuth: computed(() => authStore.getAuth)
});

const emits = defineEmits(['exit']);

const idInterval = () =>
  setInterval(() => (state.clocks = new Date().toLocaleString('ru-RU')), 1000);
idInterval();

onBeforeUnmount(() => clearInterval(idInterval()));
</script>

<style>
.name_sep_conteiner {
  justify-content: space-around;
}
.header-nav {
  background-color: #262626;
  color: #ececec;
  width: 100vw;
  display: flex;
  justify-content: space-between;
  height: 40px;
  padding: 5px;
  align-items: 10px;
  user-select: none;
  position: fixed;
  top: 0px;
  z-index: 6;
}
.rout-nav {
  overflow: hidden;
}
.logo-block {
  display: flex;
  margin-left: 30px;
}
.logo-block > div {
  display: flex;
  flex-wrap: wrap;
  font-size: 10px;
  flex-direction: column;
}
.logo-block > div > span {
  margin-left: 5px;
  padding: 0px;
}
.clock {
  display: flex;
  align-items: center;
  margin-left: 500px;
}
.clock > .data {
  text-align: center;
}
.setting-po {
  margin-right: 50px;
  cursor: pointer;
}
.initial {
  font-size: 14px;
  font-weight: bold;
}
.role {
  font-size: 12px;
}
.profile p {
  display: flex;
  flex-direction: column;
  margin: 0px;
  margin-left: 5px;
  margin-right: 5px;
}
.profile {
  width: 250px;
  display: flex;
  margin-left: 500px;
  cursor: pointer;
  margin-right: 50px;
}
.profile > div {
  display: flex;
}
.profile > div:hover {
  background: #4d4d4d;
}
.profile a:hover {
  background: #4d4d4d;
  padding-left: 3px;
  padding-right: 3px;
}
</style>
