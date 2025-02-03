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
          <YInput
            class="initial authorization__input"
            type="text"
            id="tabel"
            name="tabel"
            v-model="state.selectTabel"
            placeholder="Введите табельный номер"
          />
        </div>
        <div class="authorization__inputs">
          <label class="authorization__label" for="initial">Логин</label>
          <YInput
            type="text"
            class="initial authorization__input"
            name="initial"
            id="initial"
            placeholder="Введите логин"
            v-model="state.selectLogin"
          />
        </div>

        <div class="authorization__inputs">
          <div class="authorization__inputs__password">
            <label class="authorization__label" for="password">Пароль</label>
            <YIcon name="eyeOff" />
            <YIcon name="eye" />
          </div>
          <YInput
            class="initial authorization__input"
            type="password"
            name="password"
            id="password"
            placeholder="Введите пароль"
            v-model="state.password"
          />
        </div>

        <div class="authorization__save-account">
          <YCheckbox
            disabled
            size="big"
            id="save"
            class="authorization__save-account__checkbox"
          />
          <label for="save" class="authorization__label">
            Запомнить аккаунт
          </label>
        </div>
        <YButton
          class="authorization__login"
          disabled
          type="submit"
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
import { computed, onMounted, reactive } from 'vue';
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
  strTabels: '',
  flagsBlocingInput: false,
  passwordFlags: false,

  getUsers: computed(() => usersStore.getUsers),
  getAuth: computed(() => authStore.getAuth)
});

const unAuth = () => authStore.unAuth();

const login = async () => {
  if (state.password < 2) return 0;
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

  showMessage('', res.message, res.type);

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

  if (state.getUsers.length) {
    state.selectLogin = state.getUsers[0].login;
    state.selectTabel = state.getUsers[0].tabel;
  }
});
</script>

<style scoped>
:global(body) {
  background-color: #d8e7fd;
}

main.authorization {
  padding: 55px;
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
</style>
