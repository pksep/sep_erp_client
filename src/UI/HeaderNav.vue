<template>
  <header class="header">
    <div class="logo header__logo">
<<<<<<< HEAD
      <div class="logo__cont"
        @click="hendleClick()"
      >
        <img class="logo__img" src="@/assets/img/logo.svg" alt="logo">        
      </div>      
    </div>   
=======
      <div class="logo__cont" @click="$router.push('/')">
        <img class="logo__img" src="@/assets/img/logo.svg" alt="logo" />
      </div>
    </div>
>>>>>>> c9c9c255ec7af74a2e70009c2b1b0c55dbf62084

    <div class="header__search">
      <YSearch v-bind="{ showHistory: true, placeholder: 'Поиск' }" />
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
            avatar:
              'https://bogatyr.club/uploads/posts/2023-06/1686903015_bogatyr-club-p-derevo-na-fone-rassveta-instagram-45.jpg'
          },
<<<<<<< HEAD
          languages:
            {
              items: ['En', 'Ru'], defaultValue: 'Ru'
            },
            avatar:''}"
        @click="(val:any) => transitions(val)"
        @theme-change=""
        @language-switch=""
        >
      </YUserMenu>
    </div>    
=======
          languages: {
            items: ['En', 'Ru'],
            defaultValue: 'Ru'
          }
        }"
        @click="transitions"
      />
    </div>
>>>>>>> c9c9c255ec7af74a2e70009c2b1b0c55dbf62084
  </header>

  <!-- <div class="header-nav">
    <div class="logo-block">
      <img src="@/assets/logo2.png" alt="logo" class="logo-po" />
      <div class="name_sep_conteiner">
        <span class="title-logo">Система</span>
        <span class="title-logo">Эффективного</span>
        <span class="title-logo">Производства</span>
      </div>
    </div>
    <div class="clock">
      <DatePicker v-model="state.date" color="gray">
        <template v-slot="{ inputEvents }">
          <span class="data" v-on="inputEvents">{{ state.clocks }}</span>
        </template>
      </DatePicker>
    </div>
    <div class="profile">
      <div @click="$router.push('/')">
        <unicon name="user" fill="white" />
        <p style="padding-right: 15px; padding-left: 10px">
          <span class="initial">
            {{ state.getAuth ? state.getAuth.login : '' }}
            <span class="status_online_circle tooltip">
              <span class="tooltiptext">Сотрудник в системе</span>
            </span>
          </span>
          <span class="role">
            {{ state.getAuth?.role?.name || '' }}
          </span>
        </p>
      </div>
      <a @click="emits('exit')">
        <unicon name="power" fill="white" />
      </a>
    </div>
    <router-link to="/settings">
      <span class="setting-po">
        <unicon name="setting" fill="white" />
      </span>
    </router-link>
  </div> -->  
</template>
<script setup lang="ts">
import { computed, onBeforeUnmount, reactive } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useRouter } from 'vue-router';

const router = useRouter();
const authStore = useAuthStore();
const state = reactive({
  clocks: new Date().toLocaleString('ru-RU'),
  date: new Date(),

  getAuth: computed(() => authStore.getAuth)
});
const hendleClick = () => {
  document.querySelector('.menu__list-item.active').classList.remove('active');
  router.push('/')
}

const emits = defineEmits(['exit']);
const transitions = (options: string): void => {
  switch (options) {
    case 'profile':
      router.push(`/employee/edit/${state.getAuth?.id}`);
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

onBeforeUnmount(() => clearInterval(idInterval()));
</script>

<style>
.header {
  width: 98vw;
  padding: 14px 25px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  position: fixed;
<<<<<<< HEAD
  top: 0;  
  box-shadow: 0 4px 10px 0 rgba(0, 0, 0, 0.05);
  z-index: 9999 !important;
=======
  top: 0;
  box-shadow: 0 4px 10px 0 rgba(0, 0, 0, 0.05);
>>>>>>> c9c9c255ec7af74a2e70009c2b1b0c55dbf62084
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
  margin-top: 4px;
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

/* старые стили */
/* .name_sep_conteiner {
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
} */
</style>
