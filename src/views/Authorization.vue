<template>
  <main class="authorization">
    <section class="authorization__block">
      <LoginForm
        v-if="state.sessions === null"
        @unmount="login"
        v-model="state.loginData"
      />
      <template v-else>
        <article class="authorization__block-sessions">
          <figure class="authorization__block-session__figure">
            <picture>
              <img src="@/assets/icons/Logotype.png" alt="логотип sep-erp" />
            </picture>
          </figure>
          <h1 class="authorization__block-sessions__heading">
            Вход в ERP-систему
          </h1>
          <h2 class="authorization__block-sessions__subheading">
            C возвращением!
          </h2>
          <div
            class="authorization__block-sessions__account authorization__block-sessions__account_create"
          >
            <div class="authorization__block-sessions__account__create-icon">
              <YIcon name="plus" width="32" height="30" />
            </div>
            <h3 class="authorization__block-sessions__account__title">
              Добавить аккаунт
            </h3>
          </div>
          <template v-for="session of state.sessions" :key="session.id">
            <YSelectList>
              <template #header>
                <div class="authorization__block-sessions__account">
                  <picture
                    class="authorization__block-sessions__account__picture"
                  >
                    <img
                      class="authorization__block-sessions__account__picture__image"
                      :src="getAvatars(session.id)"
                      alt="аватар пользователя"
                    />
                  </picture>
                  <h3 class="authorization__block-sessions__account__title">
                    {{ session.login }}
                  </h3>
                  <p
                    class="authorization__block-sessions__account__description"
                  >
                    {{ session.tabel }}
                  </p>
                </div>
              </template>
              <template #options>
                <Password v-model="state.loginData.password" />
                <YButton
                  class="authorization__login"
                  type="submit"
                  :disabled="state.isDisabledLogin"
                  size="small"
                  @click="
                    login({
                      login: session.login,
                      password: state.loginData.password,
                      saveSession: true
                    })
                  "
                  >Войти</YButton
                >
              </template>
            </YSelectList>
          </template>
        </article>

        <div class="authorization__active-toolbar">
          <span
            :class="[`authorization__active-toolbar__circle`, { active: true }]"
          ></span>
          <span
            :class="[
              `authorization__active-toolbar__circle`,
              { active: false }
            ]"
          ></span>
        </div>
      </template>
    </section>
  </main>
</template>
<script setup lang="ts">
import { showMessage } from '@/utils/';
import { computed, onMounted, onBeforeMount, reactive } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { useUsersStore } from '@/stores/users';
import { useSolidworksStore } from '../stores/solidworks';
import LoginForm from '@/components/Authorization/LoginForm.vue';
import Password from '@/components/Authorization/Password.vue';

const usersStore = useUsersStore();
const authStore = useAuthStore();
const solidworksStore = useSolidworksStore();

const router = useRouter();
const route = useRoute();

const emits = defineEmits(['exit']);

const state = reactive({
  loginData: {
    tabels: [],
    logins: [],
    profiles: [],
    password: ''
  },
  isDisabledLogin: false,
  getUsers: computed(() => usersStore.getUsers),
  getAuth: computed(() => authStore.getAuth),
  sessions: null
});

const unAuth = (): void => authStore.unAuth();

const getAvatars = (id: number): string => {
  const baseUrl = import.meta.env.DEV ? '/src/assets/img' : '/img';
  const profileFilterImage = state.loginData?.profiles.filter(
    item => item.id == id
  );
  if (!profileFilterImage[0]?.image) return '';
  const profileImage = profileFilterImage[0].image;
  return profileImage && profileImage != 'ava_defolt.png'
    ? `${baseUrl}/${profileImage}`
    : `${baseUrl}/avatar.png`;
};

const login = async ({ login, password, saveSession }) => {
  const res = await authStore.loginAuth({
    login,
    password,
    saveSession
  });

  console.log('getLogin', login);

  if (res.type != 's') return showMessage('', res.message, res.type);

  if (!state.getAuth?.id) {
    unAuth();
    emits('exit');
    return router.push('/');
  }

  if (route.redirectedFrom?.path === '/solidworks-oidc') {
    solidworksStore.redirectToSolidWorks(state.getAuth.token);
    return router.push('/solidworks-oidc');
  }

  setTimeout(() => {
    router.push('/');
  }, 1000);
};

onBeforeMount(async () => {
  state.sessions = await authStore.getSessions();
});

onMounted(async () => {
  await usersStore.getAllUsers({ light: true, checked_caсhе: false });

  state.loginData = {
    tabels: state.getUsers.map(item => item.tabel),
    logins: state.getUsers.map(item => item.login),
    profiles: state.getUsers
  };
});
</script>

<style scoped>
main.authorization {
  padding: 55px;
  min-height: 100vh;
  background-color: #d8e7fd;
}

section.authorization__block {
  display: grid;
  border-radius: 25px;
  padding: 30px 10px;
  justify-content: center;
  background: var(--white);
}

article.authorization__block-sessions {
  display: grid;
  justify-content: center;
  justify-items: center;
  align-content: start;
  gap: 25px;
  padding: 40px;
  background: var(--gradient4);
  width: 725px;
  height: calc(100vh - 165px);
  border-radius: 25px;
}

.authorization__block-sessions__heading {
  margin: 0;
  font-size: 24px;
  margin-top: -6px;
  text-align: center;
  color: var(--white);
}

.authorization__block-sessions__account {
  cursor: pointer;
  display: grid;
  background: rgba(255, 255, 255, 0.5);
  backdrop-filter: blur(30px);
  border-radius: 20px;
  row-gap: 10px;
  column-gap: 15px;
  padding: 15px 25px;
  width: 469px;
}

.authorization__block-sessions__account:not(
    .authorization__block-sessions__account_create
  ) {
  justify-content: start;
  grid-template-areas:
    'a b'
    'a c';
  & .authorization__block-sessions__account__title {
    grid-area: b;
    margin-top: 6px;
  }
}

.authorization__block-sessions__account_create {
  align-items: center;
  grid-template-columns: 0.1fr 0.9fr;
  & .authorization__block-sessions__account__title {
    color: var(--grey5);
    font-size: 16px;
  }
}

.authorization__block-sessions__subheading {
  color: var(--white);
  font-size: 40px;
  margin: 0;
}

.authorization__block-sessions__account__title {
  margin: 0;
  font-size: 18px;
}

.authorization__block-sessions__account__description {
  color: var(--text-grey);
  margin: 0;
  margin-bottom: 3px;
  grid-area: c;
}

figure.authorization__block-session__figure {
  margin: 0;
}

.authorization__block-sessions__account__create-icon {
  display: grid;
  place-items: center;
  background-color: var(--white);
  height: 60px;
  width: 60px;
  color: var(--grey5);
  border-radius: 50%;
}

.authorization__block-sessions__account__picture {
  grid-area: a;
  & .authorization__block-sessions__account__picture__image {
    border-radius: 50%;
    width: 60px;
    height: 60px;
  }
}

.authorization__active-toolbar {
  display: grid;
  grid-auto-flow: column;
  column-gap: 10px;
  place-items: center;
  place-content: center;
  margin-top: 10px;
  & .authorization__active-toolbar__circle {
    display: inline-block;
    border-radius: 50%;
    width: 11px;
    height: 11px;
    background: var(--grey1);
    &.active {
      background: var(--blue1);
    }
  }
}
</style>
