<template>
  <header class="header-nav">
    <div class="container">
      <div class="header-nav__wrapper">
        <div class="header-nav__logo">
          <img src="./../assets/logo2.png" alt="Логотип" />
          <!-- <YSearch :placeholder="'Placeholder'" /> -->
          <YButton
            type="ghost"
            class="header-nav__burger"
            @click="showAsideBarNavigation"
          >
            <YIcon :name="iconMenu()" />
          </YButton>
        </div>
        <div class="header-menu">
          <div class="search">
            <YSearch :global="true" />
          </div>
          <button type="button" class="header-nav__pro-button">
            Улучшить до PRO
          </button>
          <YButton type="ghost" class="header-nav__notification">
            <YIcon name="notification" />
          </YButton>
          <YUserMenu
            :user="userMenuData"
            :languages="state.languages"
            @click="option => handleTypeOption(option)"
            @themeChange="changeTheme"
            @languageSwitch="changeLanguage"
            :closeAfterClick="false"
            :isBlackTheme="state.isBlackTheme"
          />
        </div>
      </div>
    </div>
  </header>
</template>
<script setup lang="ts">
import { useGlobalStore } from '@/stores/global';
import { useAuthStore } from '@/stores/auth';
import { computed, reactive, nextTick, onMounted } from 'vue';
import { useRouter } from 'vue-router';

const authStore = useAuthStore();
const storeGlobal = useGlobalStore();

const router = useRouter();

const state = reactive({
  getAuth: computed(() => authStore.getAuth),
  isShowMenuLocal: computed(() => storeGlobal.getIsShowAsideNavBar),
  isBlackTheme: localStorage.getItem('dark-mode') === 'true' ? true : false,
  languages: {
    items: ['Ru', 'En'],
    defaultValue: localStorage.getItem('SELECT-LANG-LOCALE')
  }
});

// Создает эмит для события "exit"
const emits = defineEmits(['exit']);

const iconMenu = (): void =>
  state.isShowMenuLocal === 'true' ? 'menuClose' : 'menuOpen';
// Перенаправляет на адрес с компонентом настройки
const goToSettings = (): void => {
  router.push('/settings');
};

// Перенаправляет на адрес с компонентом профиль
const goToProfile = (): void => {
  router.push(`/employee/edit/${state.getAuth.id}`);
};

// Меняет тему всего сайта, исходя из значения в локальном хранилище
const changeTheme = (): void => {
  const theme = localStorage.getItem('dark-mode');

  if (theme === 'true') {
    localStorage.setItem('dark-mode', 'false');
  } else {
    localStorage.setItem('dark-mode', 'true');
  }

  nextTick(() => router.go(0));
};

// Меняет язык для всего сайта, исходя из значения в локальном хранилище
const changeLanguage = (object: { index: number; value: string }) => {
  localStorage.setItem('SELECT-LANG-LOCALE', object.value);
  nextTick(() => router.go(0));
};

// Получает выбранную опцию из пользовательского меню
const handleTypeOption = (option: string): void => {
  switch (option) {
    case 'profile':
      goToProfile();
      break;
    case 'options':
      goToSettings();
      break;
    case 'exit':
      emits('exit');
      break;
    case 'theme':
      changeTheme();
      break;
    default:
      break;
  }
};

// Формирует объект пользователя, который создается из данных хранилища
const userMenuData = {
  avatar: state.getAuth ? state.getAuth.avatar : '',
  name: state.getAuth ? state.getAuth.login : '',
  role: state.getAuth?.role?.description || ''
};

// Контролирует состояние левого меню с базами октрытое\закрытое
const showAsideBarNavigation = () => {
  state.isShowMenuLocal == 'true'
    ? storeGlobal.switchIsShowAsideNavBar('false')
    : storeGlobal.switchIsShowAsideNavBar('true');
  iconMenu();
};

onMounted(() => {
  iconMenu();
});
</script>

<style lang="scss" scoped>
.search {
  width: 553px;
  margin-right: 211px;
  display: flex;

  @media screen and (max-width: $desktop-fullHD) {
    margin-right: 211px;
  }

  @media screen and (max-width: $desktop-full) {
    margin-right: 0;
  }

  @media screen and (max-width: $desktop-lg) {
    width: 500px;
  }
}

.container {
  padding: 10px 15px;
  width: 100%;
  max-width: $desktop-fullHD;
  margin: 0 auto;
}

.header-nav {
  background-color: $WHITE;
  color: $GREY-ECECEC;
  min-width: 100%;
  display: flex;
  justify-content: space-between;
  height: 68px;
  align-items: center;
  user-select: none;
  position: fixed;
  top: 0;
  z-index: 6;
  left: 0;

  &__wrapper {
    display: flex;
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
    width: inherit;
    height: 49px;
  }

  &__logo {
    border-radius: 5px;
    display: flex;
    align-items: center;
    gap: 10px;
    height: 47px;

    img {
      background-color: $WHITE-F8F9FD;
      height: inherit;
      object-fit: contain;
      min-width: 187px;
    }
  }

  &__burger.ghost-yui-kit {
    color: $BLUE-9CBEFF;
    margin-left: -6px;
  }

  &__notification {
    display: flex;
    justify-content: center;
    align-content: center;
    height: inherit;
    margin-right: -14px;

    svg {
      width: 28px;
      height: 28px;
    }
  }

  &__pro-button {
    background-image: url('./../assets/img/button-pro-static.png');
    background-repeat: no-repeat;
    background-size: cover;
    background-position: center;
    color: $WHITE;
    padding: 5px 18px;
    display: flex;
    justify-content: center;
    align-items: center;
    font-size: 12px;
    font-weight: bold;
    font-family: $PRIMARY-FONT;
    line-height: 14px;
    border: none;
    flex-shrink: 0;
    min-height: 40px;
    border-radius: 10px;
    transition: 0.3s ease-in-out;

    &:active {
      background-image: url('./../assets/img/button-pro-active.png');
    }

    &:disabled {
      background: $WHITE-F5F5F5;
      color: $GREY-757D8A;
      cursor: auto;
    }
  }
}

.header-menu {
  color: $WHITE;
  background-color: $WHITE;
  display: flex;
  align-items: center;
  gap: 25px;
  height: 100%;
}

.name_sep_container {
  justify-content: space-around;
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
  background: $GREY-4D4D4D;
}

.profile a:hover {
  background: $GREY-4D4D4D;
  padding-left: 3px;
  padding-right: 3px;
}
</style>
