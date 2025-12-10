<template>
  <main class="authorization" data-testid="Authorization">
    <AuthorizationFigure
      class="authorization-logo__mobile"
      data-testid="Authorization-Figure"
      variant="login"
    />
    <section
      class="authorization__block relative"
      data-testid="Authorization-Section"
    >
      <NewYearLights />
      <article
        v-if="state.sessions?.length && state.isNotLogin"
        class="authorization__block-sessions"
        data-testid="Authorization-Section-Sessions"
      >
        <AuthorizationFigure
          class="authorization-logo__session-figure"
          data-testid="Authorization-Figure"
          variant="session"
        />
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
          <YIcon height="40" name="hand-sign-emoji" width="40" />
        </h2>
        <div
          class="authorization__block-sessions__account authorization__block-sessions__account_create"
          @click="addAccount"
          @keyup.enter="addAccount"
          data-testid="Authorization-Sessions-AccountCreate"
          tabindex="0"
        >
          <div
            class="authorization__block-sessions__account__create-icon"
            data-testid="Authorization-Sessions-CreateIcon"
          >
            <YIcon
              data-testid="Authorization-Sessions-CreateIconSvg"
              height="32"
              name="plus"
              width="32"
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
                <Avatar
                  class="authorization__block-sessions__account__picture"
                  data-testid="sessions__account__picture__image"
                  :src="session.image"
                  :width="60"
                />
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
                  data-testid="Authorization-SelectList-Login"
                  size="small"
                  type="submit"
                  :disabled="state.isDisabledLogin"
                  @click="
                    login({
                      tabel: session.tabel,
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
          class="authorization__block-sessions-login"
          data-testid="Authorization-LoginForm"
        >
          <template #header>
            <YButton
              v-if="!state.isNotLogin"
              class="authorization__active-btn authorization__active-exit"
              data-testid="Authorization-Login-ButtonExit"
              size="large"
              tabindex="0"
              type="ghost"
              @click="state.isNotLogin = true"
            >
              <template #left-icon>
                <YIcon
                  data-testid="Authorization-ButtonExit-Icon"
                  name="chevron-left"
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
        v-if="state.sessions?.length"
        class="authorization__active-toolbar"
        data-testid="Authorization-ToolbarActive"
      >
        <span
          data-testid="Authorization-ToolbarActive-CircleLeft"
          :class="[
            `authorization__active-toolbar__circle`,
            { active: state.isNotLogin }
          ]"
        ></span>
        <span
          data-testid="Authorization-ToolbarActive-CircleRight"
          :class="[
            `authorization__active-toolbar__circle`,
            { active: !state.isNotLogin }
          ]"
        ></span>
      </div>
    </section>
  </main>
</template>
<script setup lang="ts">
import { computed, onMounted, onBeforeMount, reactive } from 'vue';
import { showMessage } from '@/utils';
import { type NavigationFailure, useRouter } from 'vue-router';

import { useAuthStore } from '@/stores/auth';
import { useUsersStore } from '@/stores/users';

import AuthorizationFigure from '@/components/Authorization/AuthorizationFigure.vue';
import LoginForm from '@/components/Authorization/LoginForm.vue';
import Password from '@/components/Authorization/Password.vue';
import Avatar from '@/UI/Avatar/Avatar.vue';
import NewYearLights from '@/UI/Holidays/NewYearLights.vue';

const usersStore = useUsersStore();
const authStore = useAuthStore();

const router = useRouter();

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

const login = async (data: {
  tabel: string;
  password: string;
  saveSession: boolean;
}): Promise<void | NavigationFailure> => {
  const res = await authStore.loginAuth(data);

  if (res.status !== 201) {
    showMessage('', res.message, 'e');
    return;
  }

  if (!state.getAuth?.id) {
    unAuth();
    emits('exit');
    return router.push('/');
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
  state.loading = false;
});
</script>

<style scoped>
main.authorization {
  --max-padding: 55px;
  padding: var(--max-padding);
  display: grid;
  grid-template-rows: 1fr;
  background-color: #d8e7fd;
  transition:
    padding 0.3s ease-in,
    transform 0.3s ease-in;
}

section.authorization__block {
  border-radius: 25px;
  padding: 45px 10px;
  padding-block: 2.75rem;
  min-height: calc(100dvh - 2 * var(--max-padding));
  background: var(--white);
  overflow: hidden;
}

section.authorization__block:has(.authorization__active-toolbar) {
  &:deep(.authorization__block__login) {
    margin-bottom: 4.375rem;
  }
}

article.authorization__block-sessions {
  --radius: 1.25rem;
  --background: rgba(255, 255, 255, 0.5);
  max-width: 45.3125rem;
  display: grid;
  height: calc(100% - 1.5625rem);
  margin: 1.5625rem auto 0;
  justify-content: center;
  justify-items: center;
  align-content: start;
  gap: 1.5625rem;
  padding: 2.5rem;
  background: var(--gradient4);
  border-radius: 1.5625rem;
}

.authorization__block-sessions__account__scroll {
  display: grid;
  overflow-y: auto;
  gap: 0.9375rem;
  scrollbar-width: none;
}

.authorization__block-sessions__heading {
  margin: 0;
  font-size: 1.5rem;
  margin-top: -0.375rem;
  text-align: center;
  color: var(--white);
}

.authorization__block-sessions__account,
:deep(.authorization__block-sessions__account-info) {
  --width: 29.1875rem;
  cursor: pointer;
  padding: 0.9375rem 1.5625rem !important;
  border: 0 !important;
  background-color: var(--background);
  border-radius: var(--radius, 1.25rem);
  display: grid !important;
  backdrop-filter: blur(1.875rem);
  row-gap: 0.625rem;
  column-gap: 0.9375rem;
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
  margin-bottom: -0.3125rem;
  padding: 0.9375rem 1.5625rem;
  & .authorization__block-sessions__account__title {
    color: var(--grey5);
    font-size: 1rem;
  }
}

.authorization__block-sessions__subheading {
  color: var(--white);
  font-size: 2.5rem;
  display: flex;
  align-items: center;
  gap: 0.875rem;
  margin: 0;
  margin-bottom: 0.9375rem;
}

.authorization__block-sessions__account__title {
  margin: 0;
  font-size: 1.125rem;
}

.authorization__block-sessions__account__description {
  color: var(--text-grey);
  margin: 0;
  grid-area: c;
  align-self: start;
}

.authorization__block-sessions__account__create-icon {
  display: grid;
  place-items: center;
  background-color: var(--white);
  height: 3.75rem;
  width: 3.75rem;
  color: var(--grey5);
  border-radius: 50%;
}

.authorization__block-sessions__account__picture {
  grid-area: a;
  margin-bottom: -3px;
}

.authorization__block-sessions__account-info__section {
  --width: 29.1875rem;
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

:deep(.authorization__block__figure.session-variant) {
  position: relative;
  margin: 0;
}

.button-yui-kit.authorization__active-exit {
  color: var(--black2);
  padding: 11.5px 13px;
  gap: 10px;
}

.authorization-logo__mobile {
  display: none;
}

@keyframes --remove-padding-zoom {
  from {
    scale: 0;
    padding: var(--max-padding);
  }
  to {
    scale: 1;
    padding: 0;
  }
}

@media (width <= 40rem) {
  main.authorization {
    --padding-block: 10.95rem;
    padding: 0;
    padding-inline: 1rem;
    grid-template-rows: auto;
    padding-block: var(--padding-block);
    overflow: hidden;
    transform: --remove-padding-zoom 0.4s ease-out forwards;
  }
  main.authorization:has(.authorization__active-toolbar) {
    height: 100dvh;
    padding-inline: 0;
    background-color: var(--white);
    --padding-block: 0;
    .authorization-logo__session-figure {
      display: block;
    }
    & figure.authorization-logo__mobile {
      display: none;
    }
    & section.authorization__block:has(.authorization__block-sessions-login) {
      .new-year-lights {
        display: none;
      }
    }
  }
  main.authorization:not(:has(.authorization__active-toolbar)) {
    & :deep(figure.authorization-logo__login) {
      display: none;
    }
  }
  :deep(.authorization__block__figure.authorization-logo__mobile) {
    display: block;
    justify-self: end;
    align-self: start;
    margin-top: -8rem;
  }
  section.authorization__block {
    min-height: auto;
    position: initial;
    & h2.authorization__block-sessions__subheading {
      font-size: 1.9rem;
    }
  }

  section.authorization__block:not(.authorization__active-toolbar) {
    padding: 0;
    & :deep(.authroziation__block__login) {
      margin-bottom: 0.95rem;
    }
  }

  :deep(button.authorization__active-btn) {
    margin-top: -1.5rem;
  }
  .authorization__block-sessions__account {
    --width: 20.75rem;
  }
  .authorization__block-sessions__account-info__section {
    --width: 20.75rem;
  }
  article.authorization__block-sessions {
    height: calc(100% - 150px);
  }
  section.authorization__block:has(.authorization__active-toolbar) {
    padding: 45px 10px;
    padding-top: 30px;
    &:deep(.authorization__block__login) {
      margin-top: 63px;
      margin-bottom: 93px;
    }
  }
}

@media (width <= 24rem) {
  article.authorization__block-sessions {
    height: 100%;
  }
}
</style>
