<template>
  <div class="conten main-block">
    <div class="items_1">
      <img src="@/assets/logo.png" alt="logo" class="logo" />
      <div>
        <h2>Система</h2>
        <h2>Эффективного</h2>
        <h2>Производства</h2>
      </div>
    </div>
    <div class="items_2">
      <div class="form-auth">
        <div class="item-form">
          <h2>Вход в систему</h2>

          <label for="tabel">Табельный номер</label>
          <select
            name="tabel"
            id="tabel"
            v-model="state.selectTabel"
            @change="changeTabelUser"
          >
            <option v-for="user in state.getUsers" :key="user">
              {{ user.tabel }}
            </option>
          </select>

          <label for="initial">Логин</label>
          <select
            name="initial"
            id="initial"
            v-model="state.selectLogin"
            @change="changeSelectUser"
          >
            <option v-for="user in state.getUsers" :key="user">
              {{ user.login }}
            </option>
          </select>

          <label for="password">Пароль</label>
          <input
            class="input-auth"
            type="password"
            name="password"
            id="password"
            ref="inputPassword"
          />

          <button type="submit" class="btn blues" @click="login">Войти</button>

          <p class="tabel-placholder" v-if="state.passwordFlags">
            {{
              state.strTabels?.length
                ? state.strTabels
                : 'Начните вводить пароль'
            }}
          </p>
          <p class="tabel-placholder" v-else>
            {{
              state.strTabels?.length
                ? state.strTabels
                : 'Начните вводить табель'
            }}
          </p>
        </div>
        <div class="item-form">
          <span
            class="btn-number"
            v-for="item in 9"
            :key="item"
            @click="tabelStrSplit(item)"
          >
            {{ item }}
          </span>

          <span
            class="btn-number"
            v-for="item in 2"
            :key="item * 20"
            @click="tabelStrSplit(item == 1 ? 'del' : 0)"
          >
            {{ item == 1 ? '&#8592;' : 0 }}
          </span>

          <span class="btn-number" @click="tabelSearch"> ВВОД </span>
        </div>
      </div>
    </div>
    <div class="item_3">
      <h4>Тестовый режим</h4>
      <div class="button r button-3">
        <input
          type="checkbox"
          class="checkbox"
          @change="changeDevMode()"
          :checked="state.devMode"
        />
        <div class="knobs"></div>
        <div class="layer"></div>
      </div>
    </div>
  </div>
</template>
<script setup>
import { showMessage } from '@/js/';
import { computed, onMounted, reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth.ts';
import { useUsersStore } from '@/stores/users';

const usersStore = useUsersStore();
const authStore = useAuthStore();
const router = useRouter();

const emits = defineEmits(['exit']);

const state = reactive({
  selectTabel: null,
  selectLogin: null,
  strTabels: '',
  flagsBlocingInput: false,
  passwordFlags: false,
  devMode: sessionStorage.getItem('devMode'),

  getUsers: computed(() => usersStore.getUsers),
  getAuth: computed(() => authStore.getAuth)
});

const inputPassword = ref(null);

const unAuth = () => authStore.unAuth();

const changeTabelUser = () => {
  state.getUsers.forEach(user => {
    if (user.tabel == state.selectTabel) state.selectLogin = user.login;
  });
};

const changeSelectUser = () => {
  state.getUsers.forEach(user => {
    if (user.login == state.selectLogin) state.selectTabel = user.tabel;
  });
};

const tabelStrSplit = num => {
  if (state.flagsBlocingInput) return false;

  if (num === 'del') {
    if (state.strTabels?.length)
      state.strTabels = state.strTabels.substring(
        0,
        state.strTabels.length - 1
      );
    return false;
  }

  state.strTabels += num;
  if (state.passwordFlags) inputPassword.value.value = state.strTabels;
};

const login = async () => {
  const password = inputPassword.value.value;
  if (password < 2) return 0;
  const res = await authStore.loginAuth({
    login: state.selectLogin,
    password
  });

  if (res.type != 's') return showMessage('', res.message, res.type);

  if (!state.getAuth?.id) {
    unAuth();
    emits('exit');
    return router.push('/');
  }

  setTimeout(() => {
    router.push('/');
  }, 1000);

  return showMessage('', res.message, res.type);
};

const tabelSearch = () => {
  let check = false;
  if (state.passwordFlags) {
    login();
    inputPassword.value.value = '';
    state.strTabels = '';
  }
  state.getUsers.forEach(user => {
    if (user.tabel === state.strTabels) {
      state.selectTabel = user.tabel;
      state.selectLogin = user.login;
      inputPassword.value.focus();
      check = true;
      state.passwordFlags = true;
      state.strTabels = '';
    }
  });
  if (!check) {
    state.flagsBlocingInput = true;
    setTimeout(() => {
      state.strTabels = '';
      state.flagsBlocingInput = false;
    }, 1500);
  }
};

const changeDevMode = () => {
  state.devMode = sessionStorage.getItem('devMode');
  if (!state.devMode) sessionStorage.setItem('devMode', true);
  else sessionStorage.removeItem('devMode');
  state.devMode = !state.devMode;

  location.reload();
};

onMounted(async () => {
  await usersStore.getAllUsers({ light: true, checked_caсhе: false });

  if (state.getUsers.length) {
    state.selectLogin = state.getUsers[0].login;
    state.selectTabel = state.getUsers[0].tabel;
  }
});
</script>
<style>
.item_3 {
  position: absolute;
  right: 50px;
  display: flex;
  justify-content: center;
  align-items: center;
  margin: 50px;
}
.item_3 > h4 {
  margin: 0px;
  padding: 0px;
  color: #ececec;
}
.item_3 > div {
  margin-left: 20px;
  margin-top: 0px;
}
h2 {
  color: #ffffff;
  margin: 2px;
  font-size: 36px;
}
.conten {
  display: flex;
  background: #2f2e33;
  height: 100vh;
  width: 100vw;
  position: fixed;
  top: 0;
  left: 0;
  margin-left: 0px;
  padding-top: 20px;
  padding-left: 10px;
  overflow: scroll;
}
.items_1 {
  display: flex;
  height: 150px;
}
.items_1 > div {
  display: flex;
  flex-direction: column;
}
.form-auth div:first-child {
  border: 1px solid aliceblue;
  border-radius: 4px;
  height: 450px;
  display: flex;
  flex-direction: column;
  padding: 10px;
  margin-top: 20px;
}
select {
  height: 40px;
  width: 300px;
  margin: 6px;
  margin-top: 0px;
  border-radius: 5px;
  border: none;
  font-size: 22px;
  padding-left: 8px;
}
.input-auth {
  height: 40px;
  width: 290px;
  border-radius: 5px;
  background-color: #e6e6e6;
  border: none;
  padding: 0px;
  padding-left: 10px;
  margin: 6px;
  margin-top: 0px;
}
label {
  margin: 6px;
  margin-bottom: 3px;
  font-size: 11px;
  font-weight: bold;
  color: #ececec;
  margin-top: 25px;
  margin-left: 8px;
}
.btn {
  height: 40px;
  width: 300px;
  margin: 6px;
  border: none;
  border-radius: 5px;
  margin-top: 25px;
  cursor: pointer;
}
.blues {
  background-color: #18a0fb;
  font-size: 16px;
  color: #ececec;
}
.form-auth div:first-child h2 {
  font-size: 23px;
  font-weight: normal;
  padding-bottom: 25px;
}
.form-auth {
  display: flex;
  margin-top: 180px;
  margin-left: 130px;
}
.form-auth div:last-child {
  display: flex;
  margin-left: 30px;
  flex-wrap: wrap;
  width: 400px;
}
.btn-number {
  border: 1px solid aliceblue;
  border-radius: 4px;
  height: max-content;
  color: #ececec;
  font-size: 25px;
  margin-left: 10px;
  margin-right: 10px;
  margin-top: 20px;
  width: 100px;
  height: 100px;
  display: flex;
  justify-content: center;
  align-items: center;
  cursor: pointer;
}
.btn-number:hover {
  background-color: #fff;
  color: black;
}
.blues:hover {
  background-color: #35aeff;
}
.tabel-placholder {
  text-align: center;
  color: white;
  font-weight: bolder;
}
.item-form {
  user-select: none;
}
</style>
