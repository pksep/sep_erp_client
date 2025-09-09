<template>
  <main class="authorization" data-testid="Authorization">
    <section class="authorization__block" data-testid="Authorization-Section">
      <article
        class="authorization__block-sessions"
        data-testid="Authorization-Section-Sessions"
        v-if="state.sessions?.length && state.isNotLogin"
      >
        <figure
          class="authorization__block-session__figure"
          data-testid="Authorization-Section-SessionsFigure"
        >
          <picture data-testid="Authorization-SessionsFigure-Picture">
            <img
              src="@/assets/icons/LogotypeWhite.png"
              alt="логотип sep-erp"
              data-testid="Authorization-SessionsFigure-PictureImage"
            />
          </picture>
        </figure>
        <h1
          class="authorization__block-sessions__heading"
          data-testid="Authorization-Sessions-Title"
        >
          Вход в ERP-систему
        </h1>
        <h2
          class="authorization__block-sessions__subheading"
          data-testid="Authorization-Sessions-Subtitle"
        >
          C возвращением!
          <YIcon name="hand-sign-emoji" width="40" height="40" />
        </h2>
        <div
          class="authorization__block-sessions__account authorization__block-sessions__account_create"
          @click="addAccount"
          @keyup.enter="addAccount"
          tabindex="0"
          data-testid="Authorization-Sessions-AccountCreate"
        >
          <div
            class="authorization__block-sessions__account__create-icon"
            data-testid="Authorization-Sessions-CreateIcon"
          >
            <YIcon
              data-testid="Authorization-Sessions-CreateIconSvg"
              name="plus"
              width="32"
              height="32"
            />
          </div>
          <h3
            class="authorization__block-sessions__account__title"
            data-testid="Authorization-SessionsAccount-Title"
          >
            Добавить аккаунт
          </h3>
        </div>
        <div
          class="authorization__block-sessions__account__scroll"
          data-testid="Authorization-SessionsAccount-TitleScroll"
        >
          <template v-for="session of state.sessions" :key="session.id">
            <YSelectList
              class="authorization__block-sessions__account-info__section"
              data-testid="Authorization-SessionsAccount-SelectList"
              header-classes="authorization__block-sessions__account-info"
              options-classes="authorization__block-sessions__account-info__login"
            >
              <template #header>
                <picture
                  class="authorization__block-sessions__account__picture"
                  data-testid="Authorization-SelectListAccount-Picture"
                >
                  <img
                    class="authorization__block-sessions__account__picture__image"
                    :src="getAvatar(session.id)"
                    alt="аватар пользователя"
                    data-testid="Authorization-SelectListAccount-Picture"
                  />
                </picture>
                <h3
                  class="authorization__block-sessions__account__title"
                  data-testid="Authorization-SelectList-Title"
                >
                  {{ session.login }}
                </h3>
                <p
                  class="authorization__block-sessions__account__description"
                  data-testid="Authorization-SelectList-Description"
                >
                  {{ session.tabel }}
                </p>
              </template>
              <template #options>
                <span
                  class="authorization__block-sessions__account-info__login__overline"
                  data-testid="Authorization-SelectList-Overline"
                />
                <Password
                  v-model="state.loginData.password"
                  @keyup.enter="
                    login({
                      login: session.login,
                      password: state.loginData.password,
                      saveSession: true
                    })
                  "
                  data-testid="Authorization-SelectList-Password"
                />
                <YButton
                  class="authorization-options__login"
                  type="submit"
                  data-testid="Authorization-SelectList-Login"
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
        </div>
      </article>
      <template v-else>
        <LoginForm
          @unmount="login"
          v-model="state.loginData"
          data-testid="Authorization-LoginForm"
        >
          <template #header>
            <YButton
              class="authorization__active-btn authorization__active-exit"
              type="ghost"
              size="large"
              tabindex="0"
              @click="state.isNotLogin = true"
              v-if="!state.isNotLogin"
              data-testid="Authorization-Login-ButtonExit"
            >
              <template #left-icon>
                <YIcon
                  name="chevron-left"
                  data-testid="Authorization-ButtonExit-Icon"
                />
              </template>
              <span
                class="authorization__active-btn__text"
                data-testid="Authorization-ButtonExit-IconText"
              >
                Назад
              </span>
            </YButton>
          </template>
        </LoginForm>
      </template>
      <div
        class="authorization__active-toolbar"
        v-if="state.sessions?.length"
        data-testid="Authorization-ToolbarActive"
      >
        <span
          :class="[
            `authorization__active-toolbar__circle`,
            { active: state.isNotLogin }
          ]"
          data-testid="Authorization-ToolbarActive-CircleLeft"
        ></span>
        <span
          :class="[
            `authorization__active-toolbar__circle`,
            { active: !state.isNotLogin }
          ]"
          data-testid="Authorization-ToolbarActive-CircleRight"
        ></span>
      </div>
    </section>
  </main>
</template>
<script setup lang="ts">
import { computed, onMounted, onBeforeMount, reactive } from 'vue';
import { showMessage, getImageString } from '@/utils';
import { PATH_TO_FILE_CDN } from '@/utils/path';
import { type NavigationFailure, useRoute, useRouter } from 'vue-router';

import { useAuthStore } from '@/stores/auth';
import { useUsersStore } from '@/stores/users';
import { useSolidworksStore } from '@/stores/solidworks';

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
  loading: false,
  image: [],
  isNotLogin: true,
  isDisabledLogin: false,
  getUsers: computed(() => usersStore.getUsers),
  getAuth: computed(() => authStore.getAuth),
  sessions: null
});

const unAuth = (): void => authStore.unAuth();

const getAvatar = (id: number): string => {
  if (state.loading) return `/img/avatar.svg`;
  return state.image.find(item => item.id == id)?.url;
};

const getAvatarImages = async (): Promise<{ id?: string; url: string }[]> => {
  const profiles = state.loginData?.profiles || state.sessions;
  return await Promise.all(
    profiles.map(async item => ({
      id: item.id,
      url: await getImageString(PATH_TO_FILE_CDN, item.image)
    }))
  );
};

const login = async ({
  login,
  password,
  saveSession
}): Promise<void | NavigationFailure> => {
  const res = await authStore.loginAuth({
    login,
    password,
    saveSession
  });

  if (res.status !== 201) {
    showMessage('', res.message, 'e');
    return;
  }

  if (!state.getAuth?.id) {
    unAuth();
    emits('exit');
    return router.push('/');
  }

  if (route.redirectedFrom?.path === '/solidworks-oidc') {
    solidworksStore.redirectToSolidWorks(state.getAuth.token);
    return router.push({ name: 'solidworks-oidc' });
  }

  setTimeout(() => {
    router.push('/');
  }, 1000);
};

onBeforeMount(async () => {
  state.sessions = authStore.getSessions();
});

const addAccount = (): void => {
  state.isNotLogin = false;
};

onMounted(async () => {
  state.loading = true;
  try {
    const userList = await usersStore.getAllUsersList();

    state.loginData = {
      tabels: userList
        .map(item => item.tabel)
        .sort((a, b) => Number(a) - Number(b))
        .map(String),
      logins: userList.map(item => item.login),
      profiles: userList,
      password: ''
    };

    const sessionForRemove = state.sessions.filter(
      session => !state.loginData.profiles.some(item => item.id === session.id)
    );
    if (sessionForRemove[0]?.id) {
      authStore.removeSession(sessionForRemove[0].id);
    }
  } catch (err) {
    if (state.sessions?.length) {
      state.loginData.profiles = state.sessions;
    }
    console.error(err);
  }
  state.image = await getAvatarImages();
  state.loading = false;
});
</script>

<style scoped>
main.authorization {
  padding: 55px;
  display: grid;
  grid-template-rows: 1fr;
  background-color: #d8e7fd;
}

section.authorization__block {
  border-radius: 25px;
  padding: 45px 10px;
  padding-block: 44px;
  min-height: calc(100vh - 2 * 55px);
  background: var(--white);
}

section.authorization__block:has(.authorization__active-toolbar) {
  &:deep(.authorization__block__login) {
    margin-bottom: 70px;
  }
}

article.authorization__block-sessions {
  --background: rgba(255, 255, 255, 0.5);
  --radius: 20px;
  display: grid;
  height: 100%;
  margin: 0 auto;
  justify-content: center;
  justify-items: center;
  align-content: start;
  gap: 25px;
  padding: 40px;
  background: var(--gradient4);
  width: 725px;
  border-radius: 25px;
}

.authorization__block-sessions__account__scroll {
  display: grid;
  overflow-y: auto;
  gap: 15px;
  scrollbar-width: none;
}

.authorization__block-sessions__heading {
  margin: 0;
  font-size: 24px;
  margin-top: -6px;
  text-align: center;
  color: var(--white);
}

.authorization__block-sessions__account,
:deep(.authorization__block-sessions__account-info) {
  --width: 467px;
  cursor: pointer;
  padding: 15px 25px !important;
  border: 0 !important;
  background-color: var(--background);
  border-radius: var(--radius, 20px);
  display: grid !important;
  backdrop-filter: blur(30px);
  row-gap: 10px;
  column-gap: 15px;
  width: var(--width);
}

:deep(
    .authorization__block-sessions__account-info__section:has(
        ul.select-list-yui-kit__list[open='true']
      )
  ) {
  & :deep(.select-list-yui-kit__current) {
    border-bottom-left-radius: 0;
    border-bottom-right-radius: 0;
    border: 0;
  }
}

:deep(.authorization__block-sessions__account-info),
.authorization__block-sessions__account:not(
    .authorization__block-sessions__account_create
  ) {
  justify-content: start !important;
  grid-template-areas:
    'a b'
    'a c';
  & .authorization__block-sessions__account__title {
    grid-area: b;
    align-self: end;
  }
}

.authorization__block-sessions__account_create {
  align-items: center;
  grid-template-columns: 0.1fr 0.9fr;
  margin-bottom: -5px;
  padding: 15px 25px;
  & .authorization__block-sessions__account__title {
    color: var(--grey5);
    font-size: 16px;
  }
}

.authorization__block-sessions__subheading {
  color: var(--white);
  font-size: 40px;
  display: flex;
  align-items: center;
  gap: 14px;
  margin: 0;
  margin-bottom: 15px;
}

.authorization__block-sessions__account__title {
  margin: 0;
  font-size: 18px;
}

.authorization__block-sessions__account__description {
  color: var(--text-grey);
  margin: 0;
  grid-area: c;
  align-self: start;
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
  margin-bottom: -3px;
  & .authorization__block-sessions__account__picture__image {
    border-radius: 50%;
    width: 60px;
    height: 60px;
  }
}

.authorization__block-sessions__account-info__section {
  --width: 467px;
  user-select: none;
}

:deep(
    .select-list-yui-kit__list.authorization__block-sessions__account-info__login
  ) {
  display: grid;
  gap: 15px;
  background-color: var(--background);
  position: static;
  margin-top: 0;
  padding: 25px;
  padding-top: 0px;
  border-radius: 0 0 var(--radius) var(--radius);
  border: 0;
  & .authorization__block-sessions__account-info__login__overline {
    border: 1px solid var(--blue1);
    border-radius: 68px;
  }
  & fieldset.input-yui-kit {
    margin: 0;
    border-radius: 12px;
    &::before {
      border: 0;
    }
    & input.input-yui-kit__input {
      padding-top: 18.5px;
      padding-bottom: 18.5px;
    }
  }
  & button.button-yui-kit.authorization-options__login {
    padding: 16px;
    background: var(--blue1);
    justify-content: center;
    font-size: 20px;
  }
}

.authorization__active-toolbar {
  display: grid;
  grid-auto-flow: column;
  column-gap: 10px;
  place-items: center;
  place-content: center;
  margin-top: 25px;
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

.authorization__active-btn {
  display: inline-grid;
  justify-self: start;
  align-items: center;
  & :deep(span:first-child) {
    margin-top: 2px;
  }
  & .authorization__active-btn__text {
    font-size: 20px;
    color: var(--text-black);
  }
}

.button-yui-kit.authorization__active-exit {
  color: var(--black2);
  padding: 11.5px 13px;
  gap: 10px;
}
</style>
