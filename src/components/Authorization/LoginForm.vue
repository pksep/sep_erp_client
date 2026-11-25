<template>
  <section class="login-form" :data-testid="props.dataTestid">
    <header class="login-form__header" data-testid="LoginForm-Header">
      <slot name="header" />

      <BrandIcon class="authorization-figure__logo" />
    </header>

    <div class="authorization__block--login" data-testid="LoginForm-Block">
      <h1 class="authorization__title" data-testid="LoginForm-Block-Title">
        Вход в ERP-систему
      </h1>

      <div
        class="authorization__inputs"
        data-testid="LoginForm-Inputs-TabelNumber"
      >
        <label
          class="authorization__label authorization__label--darken"
          data-testid="LoginForm-TabelNumber-Label"
          for="tabel"
          >Табельный номер</label
        >

        <YCombobox
          id="tabel"
          class="authorization__combobox"
          data-testid="LoginForm-TabelNumber-Combobox"
          placeholder="Введите табельный номер"
          :default-option="loginState.data.tabel"
          :disable-open="loginState.data.tabels?.length == 0"
          :options="loginState.data.tabels"
          @change="getTabel"
          @error="findData"
          @focusout-option="changeCombobox"
          @keyup.enter="login"
        />
      </div>

      <div
        v-if="authWithLogin"
        class="authorization__inputs"
        data-testid="LoginForm-Inputs-Login"
      >
        <label
          class="authorization__label authorization__label--darken"
          data-testid="LoginForm-Login-Label"
          for="initial"
        >
          Логин
        </label>

        <YCombobox
          id="initial"
          class="authorization__combobox"
          data-testid="LoginForm-Login-Combobox"
          name="initial"
          placeholder="Введите логин"
          :default-option="loginState.data.login"
          :disable-open="loginState.data.logins?.length == 0"
          :options="loginState.data.logins"
          @change="getLogin"
          @error="findData"
          @focusout-option="changeCombobox"
          @keyup.enter="login"
        />
      </div>

      <Password
        v-model="loginState.data.password"
        data-testid="LoginForm-Password"
        @keyup.enter="login"
      />

      <div
        class="authorization__save-account"
        data-testid="LoginForm-SaveAccount"
      >
        <YCheckbox
          id="save"
          v-model="loginState.isSaveSession"
          class="authorization__save-account-checkbox"
          data-testid="LoginForm-SaveAccount-Checkbox"
          size="big"
        />

        <label
          class="authorization__label authorization__label--checkbox"
          data-testid="LoginForm-Checkbox-Label"
          for="save"
        >
          Запомнить аккаунт
        </label>
      </div>

      <YButton
        ref="buttonLoginRef"
        class="authorization__button--login"
        data-testid="LoginForm-Login-Button"
        size="small"
        type="submit"
        :aria-hidden="loginState.isDisabledLogin || props.loginBlocked"
        :disabled="loginState.isDisabledLogin || props.loginBlocked"
        @click="login"
        @keyup.enter="login"
      >
        Войти
      </YButton>
    </div>
  </section>
</template>

<script setup lang="ts">
import { reactive, watch, onMounted, ref } from 'vue';
import Password from '@/components/Authorization/Password.vue';
import { showMessage } from '@/utils/';
import {
  ILoginData,
  ILoginFormProps,
  ILoginPayload
} from '@/components/Authorization/interfaces/interfaces';
import BrandIcon from '@/UI/Icons/BrandIcon.vue';

interface State {
  data: ILoginData;
  isSaveSession: boolean;
  isDisabledLogin: boolean;
}

const props = withDefaults(defineProps<ILoginFormProps>(), {
  dataTestid: 'LoginForm',
  loginBlocked: false
});

const emits = defineEmits<(e: 'unmount', payload: ILoginPayload) => true>();

// В .env значение может оканчиваться точкой с запятой.
const authWithLogin =
  import.meta.env.VITE_AUTH_WITH_LOGIN?.trim().replace(/;$/, '') !== 'false';

const loginState = reactive<State>({
  data: {
    login: '',
    password: '',
    tabel: 'null',
    logins: [],
    profiles: [],
    tabels: []
  },
  isSaveSession: true,
  isDisabledLogin: true
});

const buttonLoginRef = ref(null);

const loginData = defineModel<ILoginData | null>();

const findData = (): void => {
  const arrLogins = loginState.data.logins;
  const arrTabels = loginState.data.tabels;
  const arrLoginsFilter = loginState.data.login
    ? arrLogins.includes(loginState.data.login)
    : false;
  const arrTabelsFilter = loginState.data.tabel
    ? arrTabels.includes(loginState.data.tabel)
    : false;
  if (!(arrLoginsFilter || arrTabelsFilter)) {
    showMessage(
      '',
      'Пользователь не найден или данные введены неправильно',
      'e'
    );
  }
  return;
};

const getLogin = (login: string): void => {
  loginState.data.login = login;
  loginState.data.tabel =
    loginState.data.profiles.find(profile => profile.login === login)?.tabel ||
    '';
};

const getTabel = (tabel: string): void => {
  loginState.data.tabel = tabel;
  loginState.data.login =
    loginState.data.profiles.find(profile => profile.tabel === tabel)?.login ||
    '';
};

watch(
  () => loginState.data.tabel,
  newValue => {
    if (newValue) {
      getTabel(newValue);
    }
  },
  { once: true }
);

watch(
  () => loginState.data.login,
  newValue => {
    if (newValue) {
      getLogin(newValue);
    }
  },
  { once: true }
);

/** Проверяет выбранный профиль и передаёт введённые данные на авторизацию. */
const login = (): void => {
  // Enter не должен отправлять форму в обход общей блокировки браузера.
  if (props.loginBlocked) return;

  const profile = loginState.data.profiles.find(
    item => item.tabel === loginState.data?.tabel
  );

  if (!profile.id) {
    showMessage(
      '',
      'Пользователь не найден или данные введены неправильно',
      'e'
    );

    return;
  }

  const payload: ILoginPayload = {
    id: profile.id,
    tabel: loginState.data.tabel ?? '',
    password: loginState.data.password ?? '',
    saveSession: loginState.isSaveSession,
    // Скрытый логин не должен попадать в запрос авторизации.
    ...(authWithLogin ? { login: loginState.data.login ?? '' } : {})
  };

  emits('unmount', payload);
};

watch(
  loginData,
  () => {
    if (loginData.value) {
      loginState.data = loginData.value;
    }
  },
  { deep: true }
);

watch(
  [
    () => loginState.data.login,
    () => loginState.data.tabel,
    () => loginState.data.password
  ],
  () => {
    loginState.isDisabledLogin = !(
      (!authWithLogin || loginState.data.login) &&
      loginState.data.tabel &&
      (!authWithLogin || loginState.data?.login != '') &&
      loginState.data?.tabel != '' &&
      loginState.data.password?.length > 2
    );
  }
);

const changeCombobox = (): void => {
  if (
    !loginState.isDisabledLogin &&
    document.activeElement.tagName !== 'INPUT'
  ) {
    buttonLoginRef.value?.$el?.focus();
  }
};

onMounted(async () => {
  if (loginData.value) {
    loginState.data = loginData.value;
  }
});
</script>

<style scoped>
.login-form {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.authorization__title {
  font-size: 30px;
  font-weight: normal;
  margin-bottom: 5px;
  margin-top: 12px;
}

.authorization__save-account {
  display: inline-grid;
  grid-template-columns: 9.4% 99.6%;
  justify-items: start;
  margin-top: 5px;
  margin-bottom: 5px;
  align-items: center;
}

button.button-yui-kit.authorization__button--login {
  background: var(--text-brand);
  font-size: 20px;
  padding: 16px 13px;
  justify-content: center;
  &:focus,
  &:focus-visible,
  &:hover {
    color: var(--surface-overlay);
    background: #548cf6;
  }
  &.disabled-yui-kit {
    color: var(--text-secondary);
    background: var(--action-disabled-bg);
  }
}

.authorization__label {
  color: var(--text-light-color);
}

.authorization__label.authorization__label--darken {
  color: var(--text-secondary);
}

label.authorization__label.authorization__label--checkbox {
  font-size: 18px;
  user-select: none;
}

.authorization__block--login {
  display: grid;
  place-content: center;
  font-size: 14px;
  gap: 25px;
  margin-top: 44px;
  margin-bottom: 129px;
  width: fit-content;
  max-width: 100%;
  justify-self: center;
}

.authorization__inputs {
  display: grid;
  gap: 7px;
}

.authorization__save-account-checkbox:disabled {
  border-color: var(--text-light-color);
}

.login-form .authorization__combobox :deep(fieldset.input-yui-kit) {
  --input-border-color: var(--border-table);

  &::before {
    border-radius: 12px;
  }
}

:deep(fieldset.input-yui-kit .input-yui-kit__input) {
  font-size: 16px;
}

:global([data-theme='dark']) .login-form :deep(input),
:global(.theme-dark) .login-form :deep(input) {
  color-scheme: dark;
}

:global([data-theme='light']) .login-form :deep(input),
:global(.theme-light) .login-form :deep(input) {
  color-scheme: light;
}

.authorization__combobox {
  --width: 460px;
  position: relative;

  & :deep(input.combobox__input) {
    width: var(--width);
    appearance: none;
    font-size: 16px;
    padding: 17px 15px;
    border-radius: var(--radius);
  }
  & :deep(.filter__header) {
    height: 56px;
    --radius: 12px;
    width: var(--width);
    color: var(--text-light-color);
    padding: 0;
    border: none;
    max-width: var(--width);
    & input.combobox__input::placeholder {
      color: var(--text-light-color);
    }
  }
  & :deep(.filter__options) {
    position: absolute;
    inset-inline: 0;
    /* Позицию в окне задаёт компонент, здесь список привязан к полю. */
    top: 100% !important;
    box-sizing: border-box;
    width: auto;
    padding: 5px 10px;
    max-height: 185px;
    max-width: 100%;
    border: 0.5px solid var(--border-table);
  }

  & :deep(li.truncate-yui-kit) {
    width: initial;
    margin-top: 5px;
    &:last-child {
      margin-bottom: 5px;
    }
  }
}

header.authorization__header {
  display: grid;
  grid-auto-flow: column;
  align-items: center;
  padding: 0 40px;
  width: 100%;
}

.login-form__header {
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

@media (max-width: 700px), (max-width: 980px) and (max-height: 600px) {
  .authorization__block--login {
    align-self: center;
    margin-top: 15px;
    margin-bottom: 15px;
    width: min(100%, 460px);
    grid-template-columns: minmax(0, 1fr);
  }
  .authorization__save-account {
    grid-template-columns: auto minmax(0, 1fr);
    column-gap: 10px;
  }
  .authorization__title {
    margin-top: 0;
  }
  header.login-form__header {
    display: flex;
    justify-content: space-between;
    padding: 0;
  }

  .authorization__combobox {
    --width: 100%;
  }
  .authorization__combobox :deep(.filter__options) {
    max-height: 117px;
  }
  .authorization__combobox :deep(input.combobox__input) {
    padding-block: 18px;
  }
  :deep(fieldset.input-yui-kit.authorization__input)
    input.input-yui-kit__input {
    padding-block: 17.5px;
  }
}
</style>
