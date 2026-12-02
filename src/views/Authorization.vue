<template>
  <main class="authorization" data-testid="Authorization">
    <BrandIcon class="authorization-logo__mobile" />

    <section
      class="authorization__block authorization__block--relative"
      data-testid="Authorization-Section"
    >
      <article
        v-if="state.sessions?.length && state.isNotLogin"
        class="authorization__block-sessions"
        data-testid="Authorization-Section-Sessions"
      >
        <BrandIcon class="authorization-figure__logo" />

        <h1
          class="authorization__sessions-heading"
          data-testid="Authorization-Sessions-Title"
        >
          Вход в ERP-систему
        </h1>
        <h2
          class="authorization__sessions-subheading"
          data-testid="Authorization-Sessions-Subtitle"
        >
          C возвращением!
          <YIcon height="40" name="hand-sign-emoji" width="40" />
        </h2>
        <div
          class="authorization__account authorization__account--create"
          data-testid="Authorization-Sessions-AccountCreate"
          tabindex="0"
          @click="addAccount"
          @keyup.enter="addAccount"
        >
          <div
            class="authorization__account-create-icon"
            data-testid="Authorization-Sessions-CreateIcon"
          >
            <YIcon
              data-testid="Authorization-Sessions-CreateIconSvg"
              height="32"
              name="plus"
              width="32"
            />
          </div>
          <div
            class="authorization__account-title"
            data-testid="Authorization-SessionsAccount-Title"
          >
            Добавить аккаунт
          </div>
        </div>
        <div
          class="authorization__account-scroll"
          data-testid="Authorization-SessionsAccount-TitleScroll"
        >
          <template v-for="session of state.sessions" :key="session.id">
            <YSelectList
              class="authorization__account-section"
              data-testid="Authorization-SessionsAccount-SelectList"
              header-classes="authorization__account-header"
              options-classes="authorization__account-login"
            >
              <template #header>
                <Avatar
                  class="authorization__account-picture"
                  data-testid="sessions__account__picture__image"
                  :src="session.image"
                />
                <div
                  class="authorization__account-title"
                  data-testid="Authorization-SelectList-Title"
                >
                  {{ session.login }}
                </div>
                <p
                  class="authorization__block-sessions__account__description"
                  data-testid="Authorization-SelectList-Description"
                >
                  {{ session.tabel }}
                </p>
              </template>
              <template #options>
                <span
                  class="authorization__account-overline"
                  data-testid="Authorization-SelectList-Overline"
                />
                <Password
                  v-model="state.loginData.password"
                  data-testid="Authorization-SelectList-Password"
                  @keyup.enter="loginWithSavedAccount(session.tabel)"
                />
                <YButton
                  class="authorization__button--login"
                  data-testid="Authorization-SelectList-Login"
                  size="small"
                  :disabled="!canLoginWithSavedAccount"
                  @click="loginWithSavedAccount(session.tabel)"
                  >Войти</YButton
                >
              </template>
            </YSelectList>
          </template>
        </div>
      </article>
      <template v-else>
        <LoginForm
          v-model="state.loginData"
          data-testid="Authorization-LoginForm"
          :class="[
            'authorization__block-sessions-login',
            { 'authorization__block-sessions-login--page': !state.isNotLogin }
          ]"
          :login-blocked="isLoginBlocked"
          @unmount="login"
        >
          <template #header>
            <YButton
              v-if="!state.isNotLogin"
              class="authorization__nav-button authorization__nav-button--back"
              data-testid="Authorization-Login-ButtonExit"
              tabindex="0"
              type="ghost"
              @click="state.isNotLogin = true"
            >
              <template #left-icon>
                <YIcon
                  class="authorization__back-icon"
                  data-testid="Authorization-ButtonExit-Icon"
                  name="chevron-left"
                />
              </template>
              <span
                class="authorization__nav-button-text"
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
        class="authorization__toolbar"
        data-testid="Authorization-ToolbarActive"
      >
        <span
          data-testid="Authorization-ToolbarActive-CircleLeft"
          :class="[
            `authorization__toolbar-circle`,
            { 'authorization__toolbar-circle--active': state.isNotLogin }
          ]"
        ></span>
        <span
          data-testid="Authorization-ToolbarActive-CircleRight"
          :class="[
            `authorization__toolbar-circle`,
            { 'authorization__toolbar-circle--active': !state.isNotLogin }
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

import LoginForm from '@/components/Authorization/LoginForm.vue';
import Password from '@/components/Authorization/Password.vue';
import Avatar from '@/UI/Avatar/Avatar.vue';
import { ILoginData } from '@/components/Authorization/interfaces/interfaces';
import BrandIcon from '@/UI/Icons/BrandIcon.vue';
import {
  isClientError,
  isTooManyRequestsError,
  isUnauthorizedError
} from '@pksep/reqi';
import { useBrowserLoginBlock } from '@/extensions/use-browser-login-block';

const usersStore = useUsersStore();
const authStore = useAuthStore();
const isLoginBlocked = useBrowserLoginBlock();

const router = useRouter();

const emits = defineEmits(['exit']);

const state = reactive<{
  loginData: ILoginData;
  loading: boolean;
  image: string[];
  isNotLogin: boolean;
  sessions: any;
}>({
  loginData: {
    tabels: [],
    logins: [],
    profiles: [],
    password: '',
    login: '',
    tabel: '',
    id: 0
  },
  loading: false,
  image: [],
  isNotLogin: true,
  sessions: null
});

const getAuth = computed(() => authStore.getAuth);
const canLoginWithSavedAccount = computed(
  () => Boolean(state.loginData.password) && !isLoginBlocked.value
);

/** Отправляет пароль сохранённого аккаунта через общую авторизацию. */
async function loginWithSavedAccount(
  tabel: string
): Promise<void | NavigationFailure> {
  if (!canLoginWithSavedAccount.value) return;

  return login({
    tabel,
    password: state.loginData.password,
    saveSession: true
  });
}

const unAuth = (): void => authStore.unAuth();

/** Выполняет вход и показывает ошибки авторизации в контексте формы. */
const login = async (data: {
  tabel: string;
  password: string;
  saveSession: boolean;
}): Promise<void | NavigationFailure> => {
  // Сохранённый аккаунт использует тот же запрет Enter, что обычная форма.
  if (isLoginBlocked.value) return;

  try {
    await authStore.loginAuth(data);

    const token = authStore.getAuth?.token;
    const params = new URLSearchParams(window.location.search);
    const mobileLogin = router.currentRoute.value.name === 'mobile-login';
    const redirect = mobileLogin ? null : params.get('redirect');

    if (redirect && token) {
      try {
        const url = new URL(redirect, window.location.origin);
        url.searchParams.set('token', token);
        window.location.href = url.toString(); // редирект на redirect с токеном
        return;
      } catch (e) {
        console.error('Invalid redirect URL', redirect);
      }
    }

    const redirectUrl = sessionStorage.getItem('redirectUrl');
    if (mobileLogin) {
      sessionStorage.removeItem('redirectUrl');
      const destination =
        redirectUrl && /^\/apps(?:\/|$)/.test(redirectUrl)
          ? redirectUrl
          : '/apps/';
      await router.replace(destination);
      return;
    }

    if (redirectUrl) {
      sessionStorage.removeItem('redirectUrl');
      await router.replace(redirectUrl);
      return;
    } else {
      router.replace('/');
    }

    if (!getAuth.value?.id) {
      unAuth();
      emits('exit');
      return window.location.reload();
    }

    setTimeout(() => {
      router.push('/');
    }, 1000);
  } catch (error) {
    if (isClientError(error)) {
      state.loginData.password = '';
      let message = error.message;

      if (isUnauthorizedError(error)) {
        // На форме входа 401 означает отказ в авторизации, а не истечение сеанса.
        message = 'Неверный табельный номер или пароль';
      } else if (isTooManyRequestsError(error)) {
        // Reqi заменяет текст ответа 429 стандартным английским сообщением.
        message = 'Слишком много попыток входа, повторите через 1 минуту';
      }

      showMessage('', message, 'e');
      return;
    }

    throw error;
  }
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
      password: '',
      login: '',
      tabel: '',
      id: 0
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
  --toolbar-height: 36px;
  padding: var(--max-padding);
  display: grid;
  height: 100vh;
  grid-template-rows: 1fr;
  background-color: var(--surface-brand);
  transition:
    padding 0.3s ease-in,
    transform 0.3s ease-in;
}

main.authorization:has(.authorization__toolbar) {
  padding-bottom: calc(var(--max-padding) + var(--toolbar-height));
}

section.authorization__block {
  border-radius: 25px;
  padding: 45px 50px 50px 50px;
  min-height: calc(100dvh - 2 * var(--max-padding));
  background: var(--surface-main-modal);
  overflow: hidden;

  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.authorization__block--relative {
  position: relative;
  isolation: isolate;
}

/* Декор остаётся за содержимым и не перехватывает нажатия на форму. */
.authorization__block::before,
.authorization__block::after {
  content: '';
  position: absolute;
  z-index: -1;
  top: 128px;
  width: min(382px, 21.25%);
  aspect-ratio: 382 / 365;
  background: url('@/assets/img/authorization-winter.svg') no-repeat center /
    contain;
  pointer-events: none;
}

.authorization__block::before {
  left: 0;
}

.authorization__block::after {
  right: 0;
  width: min(448px, 24.92%);
  aspect-ratio: 448 / 356;
  background-image: url('@/assets/img/authorization-winter-right.svg');
}

/* На экране выбора аккаунта нет верхней панели с кнопкой «Назад». */
.authorization__block:has(.authorization__block-sessions)::before,
.authorization__block:has(.authorization__block-sessions)::after {
  top: 16px;
}

.authorization__block:has(.authorization__toolbar) {
  &:deep(.authorization__block__login) {
    margin-bottom: 70px;
  }
}

article.authorization__block-sessions {
  --radius: 20px;
  --background: var(--surface-authorization);
  max-width: 725px;
  width: 100%;
  height: calc(100% - 25px);
  display: grid;
  margin: 0 auto;
  justify-content: center;
  justify-items: center;
  align-content: start;
  gap: 25px;
  padding: 40px;
  background: var(--gradient4);
  border-radius: 25px;
}

:is([data-theme='dark'], .theme-dark) article.authorization__block-sessions {
  background: var(--tooltip-background-color);
}

section.authorization__block:has(article.authorization__block-sessions) {
  padding: 70px 50px 50px 50px;
}

.authorization__account-scroll {
  display: grid;
  overflow-y: auto;
  gap: 15px;
  scrollbar-width: none;
}

.authorization__sessions-heading {
  margin: 0;
  font-size: 24px;
  margin-top: -6px;
  text-align: center;
  color: var(--text-white);
}

.authorization__account,
:deep(.select-list-yui-kit__current.authorization__account-header) {
  --width: var(--selection-width, 461px);
  cursor: pointer;
  padding: 16.5px 15px;
  background-color: var(--background);
  border-radius: var(--radius, 20px);
  display: grid;
  backdrop-filter: blur(30px);
  row-gap: 10px;
  column-gap: 15px;
  width: var(--width);
  transition: background-color 0.3s ease;
  border: none;

  &:hover {
    border: none;
  }
}

:deep(
    .authorization__account-section:has(
        ul.select-list-yui-kit__list[open='true']
      )
  ) {
  &:deep(.select-list-yui-kit__current.active-yui-kit) {
    border-bottom-left-radius: var(--authorization-account-expanded-radius, 0);
    border-bottom-right-radius: var(--authorization-account-expanded-radius, 0);
    border-bottom: 0;
  }
}

:deep(.authorization__account-header),
.authorization__account:not(.authorization__account--create) {
  justify-content: start !important;
  grid-template-areas:
    'a b'
    'a c';
}

:deep(.authorization__account-header) :deep(.authorization__account-title),
.authorization__account:not(.authorization__account--create)
  :deep(.authorization__account-title) {
  grid-area: b;
  align-self: end;
}

.authorization__account--create {
  align-items: center;
  grid-template-columns: 0.1fr 0.9fr;
  margin-bottom: -5px;
  padding: 15px;
}

.authorization__account--create :deep(.authorization__account-title) {
  color: var(--text-secondary);
  font-size: 16px;
}

.authorization__sessions-subheading {
  color: var(--text-white);

  width: 100%;
  font-size: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  text-align: center;
  hyphens: auto;
  gap: 14px;
  margin: 0;
  margin-bottom: 15px;
}

.authorization__account-title {
  margin: 0;
  font-size: 18px;
}

.authorization__block-sessions__account__description {
  color: var(--text-secondary);
  margin: 0;
  grid-area: c;
  align-self: start;
}

figure.authorization__logo-figure {
  margin: 0;
}

.authorization__logo-figure--relative {
  position: relative;
}

.authorization__account-create-icon {
  display: grid;
  place-items: center;
  background-color: var(--action-disabled-bg);
  height: 60px;
  width: 60px;
  color: var(--text-secondary);
  border-radius: 50%;
}

.authorization__account-picture {
  --size-avatar: 30px;
  grid-area: a;
  margin-bottom: -3px;
}

.authorization__account-section {
  --width: var(--selection-width, 461px);
  user-select: none;
}

:deep(.select-list-yui-kit__list.authorization__account-login) {
  display: grid;
  gap: 15px;
  background-color: var(--background);
  position: static;
  margin-top: 0;
  padding: 25px;
  padding-top: 0px;
  border-radius: 0 0 var(--radius) var(--radius);
  border: 0;
}

.authorization__account-login .authorization__account-overline {
  border: 1px solid var(--action-primary-bg);
  border-radius: 68px;
}

:deep(.select-list-yui-kit__list.authorization__account-login)
  fieldset.input-yui-kit {
  margin: 0;
  border-radius: 12px;
}

:deep(.select-list-yui-kit__list.authorization__account-login)
  fieldset.input-yui-kit::before {
  border: 0;
}

:deep(.select-list-yui-kit__list.authorization__account-login)
  input.input-yui-kit__input {
  padding-top: 18.5px;
  padding-bottom: 18.5px;
}

.authorization__toolbar {
  display: grid;
  grid-auto-flow: column;
  column-gap: 10px;
  place-items: center;
  place-content: center;
  margin-top: 25px;
}

.authorization__toolbar-circle {
  display: inline-block;
  border-radius: 50%;
  width: 11px;
  height: 11px;
  background: var(--border-table);
}

.authorization__toolbar-circle--active {
  background: var(--action-primary-bg);
}

.authorization__nav-button {
  display: flex;
  gap: 10px;
}

.authorization__nav-button :deep(span:first-child) {
  margin-top: 2px;
}

.authorization__nav-button-text {
  font-size: 20px;
  color: var(--text-primary);
}

.authorization-logo__mobile {
  display: none;
}

.authorization__block-sessions-login--page :deep(.authorization__block--login) {
  margin-top: 7vh;
}

@media (max-width: 700px), (max-width: 980px) and (max-height: 600px) {
  .authorization__block::before,
  .authorization__block::after {
    display: none;
  }

  main.authorization,
  main.authorization:has(.authorization__toolbar) {
    --max-padding: clamp(8px, 3vw, 20px);
    height: auto;
    min-height: 100dvh;
    grid-template-columns: minmax(0, 1fr);
    padding: var(--max-padding);
  }

  section.authorization__block,
  section.authorization__block:has(article.authorization__block-sessions) {
    min-width: 0;
    padding: clamp(12px, 3.5vw, 28px);
    justify-content: flex-start;
  }

  section.authorization__block article.authorization__block-sessions {
    --selection-width: 100%;
    --authorization-account-expanded-radius: var(--radius);
    --decoration-width: min(170px, 30vw);
    position: relative;
    isolation: isolate;
    grid-template-columns: minmax(0, 460px);
    flex: 1;
    height: auto;
    padding: 40px 16px 24px;
    background: none;
    border-radius: 25px;
  }

  :is([data-theme='dark'], .theme-dark)
    section.authorization__block
    article.authorization__block-sessions {
    background: var(--tooltip-table-background-color);
  }

  /* Ветки привязаны к содержимому, чтобы оставаться рядом с логотипом. */
  .authorization__block-sessions::before,
  .authorization__block-sessions::after,
  :deep(.login-form__header)::before {
    content: '';
    position: absolute;
    z-index: -1;
    top: 11px;
    width: var(--decoration-width);
    aspect-ratio: 382 / 365;
    background: url('@/assets/img/authorization-winter.svg') no-repeat center /
      contain;
    pointer-events: none;
  }

  .authorization__block-sessions::before {
    left: 5px;
  }

  .authorization__block-sessions::after {
    right: 5px;
    width: calc(var(--decoration-width) * 448 / 382);
  }

  /* Фиксированный размер сохраняется и в сетке аккаунтов, и в шапке формы. */
  :deep(.authorization-figure__logo) {
    width: 60px;
    height: 60px;
    flex-shrink: 0;
  }

  .authorization__block-sessions .authorization-figure__logo {
    justify-self: center;
    /* Заголовок начинается ниже шаров даже на широком мобильном экране. */
    margin-bottom: max(0px, calc(var(--decoration-width) * 365 / 382 - 100px));
  }

  :deep(header.login-form__header) {
    --decoration-width: min(170px, 40vw);
    position: relative;
    isolation: isolate;
    min-height: calc(var(--decoration-width) * 356 / 448);
    align-items: flex-start;
  }

  :deep(.login-form__header)::before {
    /* Ветка перекрывает левый край логотипа на 6 px, как в мобильном макете. */
    top: 0;
    right: 54px;
    z-index: 1;
  }

  .authorization__block-sessions::after,
  :deep(.login-form__header)::before {
    aspect-ratio: 448 / 356;
    background-image: url('@/assets/img/authorization-winter-right.svg');
  }

  .authorization__sessions-heading {
    justify-self: stretch;
    margin: 0;
    color: var(--text-primary);
    font-size: 30px;
    font-weight: normal;
    text-align: center;
  }

  .authorization__account-scroll {
    width: 100%;
  }

  .authorization__account-title {
    min-width: 0;
    overflow-wrap: anywhere;
  }

  .authorization__sessions-subheading {
    color: var(--text-primary);
    font-size: clamp(22px, 6vw, 40px);
    margin-bottom: 0;
  }

  :deep(.select-list-yui-kit__list.authorization__account-login) {
    padding: 15px 0 0;
    background: none;
    border-radius: 0;
  }

  .authorization__account-overline {
    display: none;
  }

  :deep(.select-list-yui-kit__list.authorization__account-login)
    fieldset.input-yui-kit::before {
    border: 1px solid var(--border-table);
  }

  .authorization__block-sessions-login--page
    :deep(.authorization__block--login) {
    margin-top: 15px;
  }
}
</style>

<style src="@/components/Authorization/login-button.css"></style>
