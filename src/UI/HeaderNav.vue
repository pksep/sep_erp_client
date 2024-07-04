<template>
  <div class="header-nav">
    <div class="container">
      <div class="header-nav__logo">
        <img src="" alt="Логотип" />
      </div>
      <Button
        type="ghost"
        class="header-nav__burger"
        @click="showAsideBarNavigation"
      >
        <Icon />
      </Button>
      <Button type="ghost" class="header-nav__notification">
        <Icon name="notification" />
      </Button>
      <div class="header-menu">
        <UserMenu
          :user="user"
          :languages="languages"
          @click="option => handleTypeOption(option)"
          @themeChange="changeTheme"
          :closeAfterClick="true"
        />
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { useRouter } from 'vue-router';
import { computed, reactive, nextTick } from 'vue';
import { useAuthStore } from '@/stores/auth.ts';

const authStore = useAuthStore();

const router = useRouter();

const state = reactive({
  getAuth: computed(() => authStore.getAuth),
  blackTheme: false,
  iconMenu: 'menuOpen'
});

const emits = defineEmits(['exit']);

const goToSettings = () => {
  router.push('/settings');
};

const goToProfile = () => {
  router.push('/');
};

const changeTheme = () => {
  const theme = localStorage.getItem('dark-mode');

  if (theme == 'true') {
    localStorage.setItem('dark-mode', false);
  } else {
    localStorage.setItem('dark-mode', true);
  }

  nextTick(() => router.go());
};

const handleTypeOption = (option: string) => {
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

const user = {
  path: state.getAuth ? state.getAuth.path : '',
  name: state.getAuth ? state.getAuth.login : '',
  role: state.getAuth?.role?.description || ''
};

const languages = {
  items: ['Ru', 'En'],
  defaultValue: 'En'
};

const showAsideBarNavigation = () => {
  // state.isAsideBarNavigation = !state.isAsideBarNavigation;
};
</script>

<style lang="scss" scoped>
.container {
  padding: 10px 15px;
  max-width: 1920px;
  margin: 0 auto;
  display: flex;
  flex-direction: row;
  align-items: center;
}

.header-menu {
  color: $WHITE;
  background-color: $WHITE;
}

.name_sep_container {
  justify-content: space-around;
}

.header-nav {
  background-color: $WHITE;
  color: $GREY-ECECEC;
  width: 100vw;
  display: flex;
  justify-content: space-between;
  min-height: 40px;
  align-items: 10px;
  user-select: none;
  // position: fixed;
  top: 0;
  z-index: 6;

  &__logo {
    background-color: $WHITE-F8F9FD;
    min-width: 187px;
    min-height: 47px;
    border-radius: 5px;
  }

  &__burger.ghost-yui-kit {
    color: $BLUE-9CBEFF;
  }

  &__notification {
    display: flex;
    justify-content: center;
    align-content: center;
    min-height: 100%;
  }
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
