<template>
  <main class="authorization">
    <section class="authorization__block">
      <LoginForm
        v-if="state.getSessionHistory === null"
        @unmount="login"
        v-model="state.loginData"
      />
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
import LoginForm from '@/components/Authorization/LoginForm.vue';

const usersStore = useUsersStore();
const authStore = useAuthStore();
const solidworksStore = useSolidworksStore();

const router = useRouter();
const route = useRoute();

const emits = defineEmits(['exit']);

const state = reactive({
  loginData: {},

  getUsers: computed(() => usersStore.getUsers),
  getAuth: computed(() => authStore.getAuth),
  getSessionHistory: computed(() => authStore.getSessionHistory)
});

const unAuth = (): void => authStore.unAuth();

const login = async ({ login, password }) => {
  const res = await authStore.loginAuth({
    login,
    password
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

onMounted(async () => {
  await usersStore.getAllUsers({ light: true, checked_caсhе: false });
  await authStore.getSessions();

  console.log('session', state.getSessionHistory);

  state.loginData = {
    tabels: state.getUsers.map(item => item.tabel),
    logins: state.getUsers.map(item => item.login)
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
  background: var(--white);
}
</style>
