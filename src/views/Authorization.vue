<template>
  <div
    class="conten main-block"
    data-testid="Authorization-Container-MainBlock"
  >
    <div class="items_1" data-testid="Authorization-Items-Items1">
      <img
        src="@/assets/logo.png"
        alt="logo"
        class="logo"
        data-testid="Authorization-Logo-Image"
      />
      <div data-testid="Authorization-SystemTitle-Container">
        <h2 data-testid="Authorization-SystemTitle-System">Система</h2>
        <h2 data-testid="Authorization-SystemTitle-Efficient">Эффективного</h2>
        <h2 data-testid="Authorization-SystemTitle-Production">Производства</h2>
      </div>
    </div>
    <div class="items_2" data-testid="Authorization-Items-Items2">
      <div class="form-auth" data-testid="Authorization-Form-Auth">
        <div class="item-form" data-testid="Authorization-Form-ItemForm1">
          <h2 data-testid="Authorization-Form-Title">Вход в систему</h2>

          <label for="tabel" data-testid="Authorization-Form-LabelTabel"
            >Табельный номер</label
          >
          <select
            name="tabel"
            id="tabel"
            v-model="state.selectTabel"
            @change="changeTabelUser"
            data-testid="Authorization-Form-SelectTabel"
          >
            <option
              v-for="user in state.getUsers"
              :key="user.id"
              :data-testid="`Authorization-Form-OptionTabel${user.id}`"
            >
              {{ user.tabel }}
            </option>
          </select>

          <label for="initial" data-testid="Authorization-Form-LabelInitial"
            >Логин</label
          >
          <select
            name="initial"
            id="initial"
            v-model="state.selectLogin"
            @change="changeSelectUser"
            data-testid="Authorization-Form-SelectInitial"
          >
            <option
              v-for="user in state.getUsers"
              :key="user.id"
              :data-testid="`Authorization-Form-OptionInitial${user.id}`"
            >
              {{ user.login }}
            </option>
          </select>

          <label for="password" data-testid="Authorization-Form-LabelPassword"
            >Пароль</label
          >
          <input
            class="input-auth"
            type="password"
            name="password"
            id="password"
            ref="inputPassword"
            data-testid="Authorization-Form-InputPassword"
          />

          <button
            type="submit"
            class="btn blues"
            @click="login"
            data-testid="Authorization-Form-ButtonLogin"
          >
            Войти
          </button>

          <p
            class="tabel-placholder"
            v-if="state.passwordFlags"
            data-testid="Authorization-Form-PlaceholderPassword"
          >
            {{
              state.strTabels?.length
                ? state.strTabels
                : 'Начните вводить пароль'
            }}
          </p>
          <p
            class="tabel-placholder"
            v-else
            data-testid="Authorization-Form-PlaceholderTabel"
          >
            {{
              state.strTabels?.length
                ? state.strTabels
                : 'Начните вводить табель'
            }}
          </p>
        </div>
        <div class="item-form" data-testid="Authorization-Form-ItemForm2">
          <span
            class="btn-number"
            v-for="item in 9"
            :key="item"
            @click="tabelStrSplit(item)"
            :data-testid="`Authorization-Form-ButtonNumber${item}`"
          >
            {{ item }}
          </span>

          <span
            class="btn-number"
            v-for="item in 2"
            :key="item * 20"
            @click="tabelStrSplit(item == 1 ? 'del' : 0)"
            :data-testid="`Authorization-Form-ButtonNumber${item}`"
          >
            {{ item == 1 ? '&#8592;' : 0 }}
          </span>

          <span
            class="btn-number"
            @click="tabelSearch"
            data-testid="Authorization-Form-ButtonEnter"
          >
            ВВОД
          </span>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { showMessage } from '@/utils/';
import { computed, onMounted, reactive, ref } from 'vue';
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
  strTabels: '',
  flagsBlocingInput: false,
  passwordFlags: false,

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

  showMessage('', res.message, res.type);

  if (route.redirectedFrom?.path === '/solidworks-oidc') {
    solidworksStore.redirectToSolidWorks(state.getAuth.token);
    return router.push('/solidworks-oidc');
  }

  setTimeout(() => {
    router.push('/');
  }, 1000);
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

onMounted(async () => {
  await usersStore.getAllUsersList();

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
