<template>
  <header class="authorization__block__header">
    <slot name="header" />
    <figure class="authorization__block__figure">
      <picture>
        <img src="@/assets/icons/Logotype.png" alt="логотип sep-erp" />
      </picture>
    </figure>
  </header>
  <div class="authorization__block__login">
    <h1 class="authorization__title">Вход в ERP-систему</h1>
    <div class="authorization__inputs">
      <label class="authorization__label" for="tabel">Табельный номер</label>
      <YCombobox
        class="authorization__combobox"
        id="tabel"
        :options="state.data.tabels"
        :default-option="state.data.tabel"
        placeholder="Введите табельный номер"
        @change="getTabel"
      />
    </div>
    <div class="authorization__inputs">
      <label class="authorization__label" for="initial">Логин</label>
      <YCombobox
        class="authorization__combobox"
        name="initial"
        id="initial"
        placeholder="Введите логин"
        :default-option="state.data.login"
        :options="state.data.logins"
        @change="getLogin"
      />
    </div>
    <Password v-model="state.data.password" />
    <div class="authorization__save-account">
      <YCheckbox
        size="big"
        id="save"
        :disabled="state.isDisabledLogin"
        v-model="state.isSaveSession"
        class="authorization__save-account__checkbox"
      />
      <label
        for="save"
        class="authorization__label authorization__label_checkbox"
      >
        Запомнить аккаунт
      </label>
    </div>
    <YButton
      class="authorization__login"
      type="submit"
      :disabled="state.isDisabledLogin"
      size="small"
      @click="login"
      >Войти</YButton
    >
  </div>
</template>

<script setup lang="ts">
import { reactive, watch } from 'vue';
import Password from '@/components/Authorization/Password';

const state = reactive({
  data: {
    login: null,
    password: null,
    logins: [],
    tabels: []
  },
  isSaveSession: false,
  isDisabledLogin: true
});

const emits = defineEmits(['unmount']);

const loginData = defineModel();

const getLogin = (val: string): void => {
  state.data.login = val;
  state.data.tabel = state.data.tabels[state.data.logins.indexOf(val)];
};

const getTabel = (tabel: string): void => {
  state.data.tabel = tabel;
  state.data.login = state.data.logins[state.data.tabels.indexOf(tabel)];
};

const login = (): void =>
  emits('unmount', {
    id: state.data.profiles.filter(item => item.login === state.data.login)[0]
      .id,
    login: state.data.login,
    password: state.data.password,
    saveSession: state.isSaveSession
  });

watch(
  loginData,
  async () => {
    state.data = loginData.value;
  },
  { deep: true }
);

watch(
  [() => state.data.login, () => state.data.password],
  () =>
    (state.isDisabledLogin = !(
      state.data.login != null && state.data.password?.length > 2
    ))
);
</script>

<style scoped>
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
  align-items: center;
}

.authorization__login {
  --white: var(--grey6);
  font-size: 20px;
  border-radius: 12px !important;
  justify-content: center;
}

.authorization__label {
  color: var(--text-grey);
}

label.authorization__label.authorization__label_checkbox {
  font-size: 18px;
}

.authorization__block__login {
  display: grid;
  place-content: center;
  gap: 25px;
  margin-top: 44px;
  margin-bottom: 144px;
}

.authorization__inputs {
  display: grid;
  gap: 4px;
}

.authorization__save-account__checkbox:disabled {
  border-color: var(--grey7);
}

.authorization__combobox {
  --width: 460px;
  & :deep(.combobox__input) {
    width: var(--width);
    appearance: none;
  }
  & :deep(.filter__header) {
    --radius: 12px;
    width: var(--width);
    border-color: #66666659;
    padding: 16px 15px;
    max-width: var(--width);
  }
}

.authorization__combobox :deep(input.combobox__input) {
  font-size: 16px;
}

header.authorization__block__header {
  display: grid;
  grid-auto-flow: column;
  align-items: center;
  width: 100%;
  margin-top: -1px;
  & .authorization__block__figure {
    width: 60px;
    height: 60px;
    margin-right: 50px;
    justify-self: end;
  }
}
</style>
