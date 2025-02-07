<template>
  <figure class="authorization__block__figure">
    <picture>
      <img src="@/assets/icons/Logotype.png" alt="логотип sep-erp" />
    </picture>
  </figure>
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

    <div class="authorization__inputs">
      <div class="authorization__inputs__password">
        <label class="authorization__label" for="password">Пароль</label>
        <YIcon
          name="eye"
          @click="changeType"
          v-if="state.typePassword === 'text'"
        />
        <YIcon
          name="eyeOff"
          @click="changeType"
          v-if="state.typePassword === 'password'"
        />
      </div>
      <YInput
        class="authorization__input"
        :type="state.typePassword"
        name="password"
        id="password"
        placeholder="Введите пароль"
        v-model="state.data.password"
      />
    </div>

    <div class="authorization__save-account">
      <YCheckbox
        size="big"
        id="save"
        :disabled="state.isDisabledLogin"
        class="authorization__save-account__checkbox"
      />
      <label for="save" class="authorization__label"> Запомнить аккаунт </label>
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
import { onMounted, reactive, watch } from 'vue';

const state = reactive({
  data: {
    login: null,
    password: null,
    logins: [],
    tabels: []
  },
  typePassword: 'password',
  isDisabledLogin: true
});

const emits = defineEmits(['unmount']);

const loginData = defineModel();

const changeType = (): void =>
  (state.typePassword = state.typePassword != 'text' ? 'text' : 'password');

const getLogin = (val: string): void => {
  state.data.login = val;
  state.data.tabel = state.data.tabels[state.data.logins.indexOf(val)];
};

const getTabel = (tabel: string): void => {
  state.data.tabel = tabel;
  state.data.login = state.data.logins[state.data.tabels.indexOf(tabel)];
};

const login = (): void =>
  emits('unmount', { login: state.data.login, password: state.data.password });

watch(loginData, () => {
  state.data = loginData.value;
});

watch(
  [() => state.data.login, () => state.data.password],
  () =>
    (state.isDisabledLogin = !(
      state.data.login != null && state.data.password?.length > 2
    ))
);

onMounted(() => {
  state.data = loginData.value;
});
</script>

<style scoped>
.authorization__inputs__password {
  display: flex;
  align-items: center;
  justify-content: space-between;
  color: #666666;
}

fieldset.authorization__input {
  border-radius: 12px;
}

.authorization__title {
  font-size: 30px;
  font-weight: normal;
  margin-bottom: 5px;
}

.authorization__save-account {
  display: inline-grid;
  grid-template-columns: 0.1fr 0.9fr;
  align-items: center;
  gap: 15px;
}

.authorization__login {
  --white: var(--grey6);
  font-size: 22px;
  border-radius: 12px !important;
  justify-content: center;
}

.authorization__label {
  color: var(--text-grey);
}

.authorization__block__login {
  display: grid;
  place-content: center;
  gap: 25px;
  margin-bottom: 250px;
}

.authorization__block__figure {
  justify-self: end;
}

.input-yui-kit.initial::before {
  border-color: var(--grey7) !important;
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
}
</style>
