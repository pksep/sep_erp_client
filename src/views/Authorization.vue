<template>
  <main class="authorization">
    <section class="authorization__block">
      <figure class="authorization__block__figure">
        <picture>
          <img src="@/assets/icons/Logotype.png" alt="логотип sep-erp" />
        </picture>
      </figure>
      <div class="authorization__block__login">
        <h1 class="authorization__title">Вход в ERP-систему</h1>
        <div class="authorization__inputs">
          <label class="authorization__label" for="tabel"
            >Табельный номер</label
          >
          <YCombobox
            class="authorization__combobox"
            id="tabel"
            :options="state.tabels"
            :default-option="state.selectLogin"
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
            :default-option="state.selectLogin"
            :options="state.logins"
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
            v-model="state.password"
          />
        </div>

        <div class="authorization__save-account">
          <YCheckbox
            size="big"
            id="save"
            :disabled="state.isDisabledLogin"
            class="authorization__save-account__checkbox"
          />
          <label for="save" class="authorization__label">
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
    </section>
  </main>
</template>
<script setup lang="ts">
import { showMessage } from '@/utils/';
import { computed, onMounted, reactive, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { useUsersStore } from '@/stores/users';
import { useSolidworksStore } from '../stores/solidworks';

const usersStore = useUsersStore();
const authStore = useAuthStore();
const solidworksStore = useSolidworksStore();

const router = useRouter();
const route = useRoute();

const emits = defineEmits(['exit']);

const state = reactive({
  selectTabel: null,
  selectLogin: null,
  password: null,
  isDisabledLogin: true,
  typePassword: 'password',
  tabels: [],
  logins: [],

  getUsers: computed(() => usersStore.getUsers),
  getAuth: computed(() => authStore.getAuth)
});

const unAuth = (): void => authStore.unAuth();

const getLogin = (val: string): void => {
  state.selectLogin = val;
  state.selectTabel = state.getUsers.filter(
    item => state.selectLogin == item.login
  )[0].tabel;
};

const getTabel = (tabel: string): void => {
  state.selectTabel = tabel;
  state.selectLogin = state.getUsers.filter(
    item => state.selectTabel == item.tabel
  )[0].login;
};

const changeType = (): void =>
  (state.typePassword = state.typePassword != 'text' ? 'text' : 'password');

watch(
  [() => state.selectLogin, () => state.password],
  () =>
    (state.isDisabledLogin = !(
      !state.selectlogin && state.password?.length > 2
    ))
);

const login = async () => {
  const res = await authStore.loginAuth({
    login: state.selectLogin,
    password: state.password
  });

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

onMounted(async () => {
  await usersStore.getAllUsers({ light: true, checked_caсhе: false });

  state.tabels = state.getUsers.map(item => item.tabel);
  state.logins = state.getUsers.map(item => item.login);
});
</script>

<style scoped>
main.authorization {
  padding: 55px;
  min-height: 100vh;
  background-color: #d8e7fd;
}

.authorization__inputs__password {
  display: flex;
  align-items: center;
  justify-content: space-between;
  color: #666666;
}

fieldset.authorization__input {
  border-radius: 12px;
}

section.authorization__block {
  display: grid;
  border-radius: 25px;
  padding: 30px 10px;
  background: var(--white);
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
