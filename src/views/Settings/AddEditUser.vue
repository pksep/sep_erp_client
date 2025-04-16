<template>
  <BasePage>
    <template #title>{{ $t('views.profile') }}</template>

    <template #default> test </template>
  </BasePage>

  <Loader data-testid="AddEditUser-Component-Loader" v-if="state.loader" />
</template>

<script setup lang="ts">
import { computed, onMounted, reactive } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import DatePicterCustom from '@/UI/DatePicter';
import { showMessage } from '@/utils/';
import ModalOpenFile from '@/components/FileBase/ModalOpenFile';
import ModalBaseFiles from '@/components/FileBase/ModalBaseFiles';
import { isEmpty, random } from 'lodash';
import { PATH_TO_FILE_CDN } from '@/utils/path';
import { useAuthStore } from '@/stores/auth';
import { useRolesStore } from '@/stores/roles';
import { useUsersStore } from '@/stores/users';
import { photoPreloadUrl } from '@sep-erp-server/zod-shared';
import BasePage from '@/components/BasePage/BasePage.vue';

const usersStore = useUsersStore();
const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();
const rolesStore = useRolesStore();
const state = reactive({
  urlImg: '',
  imgShow: false,
  avatarFil: null,
  id: null,
  itemFiles: null,
  formData: new FormData(),
  keyWhenModalGenerateFileOpe: null,
  file_base: [],
  fileModalKe: null,
  loader: false,
  fileModalKey: 0,
  newPassword: '',
  keyWhenModalGenerateFileOpen: 0,
  allRoles: computed(() => rolesStore.allRoles),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('settings', 'changeEverything', 'employees', true)
  ),
  avatarFile: null
});

const obj = reactive({
  adress: '',
  adressProps: '',
  phone: '',
  email: '',
  initial: '',
  tabel: '',
  roles: '',
  dateWork: '',
  dateUnWork: '',
  login: '',
  password: '',
  birthday: '',
  haracteristic: '',
  primetch: '',
  remote_work: false
});

const file_unmount = val => {
  if (!val) return false;

  state.formData = val.formData;
  for (const data of state.formData.getAll('document')) {
    state.file_base.push(data);
  }
};
/**
 * Сохраняем или обновляем
 */
const saveData = async () => {
  const { action } = route.params;

  if (obj.tabel && obj.tabel.length > 4)
    return showMessage('', 'Тебель не может быть больше 4-х символов', 'w');
  if (action != 'edit' && obj.password?.length < 6)
    return showMessage('', 'Пароль не может быть меньше 6 символов', 'w');
  if (obj.login && obj.login.length < 3)
    return showMessage('', 'Логин не может быть менее 3-х символов', 'w');
  if (!obj.roles)
    return showMessage('', 'Роль должна быть выбрана обязательно!', 'w');
  if (!obj.initial)
    return showMessage('', 'Введите инициалы пользователя', 'w');
  if (!Number(obj.tabel))
    return showMessage('', 'Тебель должен быть числом', 'e');
  if (
    action === 'edit' &&
    state.newPassword?.length < 6 &&
    state.newPassword?.length > 0
  )
    return showMessage('', 'Новый пароль не может быть меньше 6 символов', 'w');

  if (!state.formData) state.formData = new FormData();

  for (const dat in obj) {
    const condisions = action === 'edit' && dat === 'password';
    if (condisions) continue;

    state.formData.append(dat, obj[dat]);
  }

  if (state.avatarFile) state.formData.append('image', state.avatarFile);

  const documentIds = [];
  state.file_base.forEach(el => el?.id && documentIds.push(el.id));
  state.formData.append('file_base', JSON.stringify(documentIds));

  if (action === 'edit' && state.newPassword?.length > 5)
    state.formData.append('new_password', state.newPassword);

  if (action === 'edit') {
    state.formData.append('id', state.id);

    const res: any = await usersStore.updateUser(state.formData);
    state.formData = null;
    setTimeout(() => window.location.reload(), 3000);
    if (res.ok) {
      return showMessage('', 'Данные переданны для обработки на сервер', 'w');
    }

    return showMessage('', 'Произошла ошибка на сервере', 'e');
  } else {
    state.loader = true;
    const { type, message, result } = await usersStore.saveUser(state.formData);
    state.formData = null;
    state.loader = false;
    setTimeout(() => {
      router.push({
        path: `/employee/edit/${result.id}`
      });
    }, 3000);

    if (type === 'error') return showMessage('Ошибка', message, 'e');
    showMessage('Успешно', 'Пользователь успешно создан', 's');
  }
};

const setAvatar = e => {
  state.avatarFile = e.target.files[0];
  photoPreloadUrl(state.avatarFile, res => {
    if (res && res.url) {
      state.imgShow = true;
      state.urlImg = res.url;
    }
  });
};

const bannedUser = async () => {
  if (isEmpty(state.id))
    return showMessage('', 'Передан пустой ID пользователя', 'w');

  state.loader = true;
  const { message, type } = await usersStore.banUserById(state.id);
  state.loader = false;

  showMessage('', message, type);
  setTimeout(() => router.push('/employee/'), 1000);
};

const setDocs = dc => {
  state.itemFiles = dc;
  if (isEmpty(state.itemFiles)) return 0;

  state.keyWhenModalGenerateFileOpen = random(10, 999);
};

const addInBaseFile = () => {
  state.fileModalKey = random(10, 999);
};

const unmountFileModal = file_base => {
  state.file_base = file_base;
};

const updateVariables = user => {
  state.id = user.id;

  obj.adress = user.adress;
  obj.adressProps = user.adressProps;
  obj.phone = user.phone;
  obj.email = user.email;
  obj.initial = user.initial;
  obj.tabel = user.tabel;
  obj.roles = user.role ? user.role.id : null;
  obj.dateWork = user.dateWork || '';
  obj.dateUnWork = user.dateUnWork || '';
  obj.login = user.login;
  obj.password = user.password;
  obj.birthday = user.birthday;
  obj.haracteristic = user.haracteristic;
  obj.primetch = user.primetch;
  obj.remote_work = user.remote_work;

  state.file_base = user.documents || [];

  state.file_base.forEach(doc => {
    if (doc.ava) {
      state.imgShow = true;
      state.urlImg = PATH_TO_FILE_CDN + doc.path;
    }
  });
};

onMounted(async () => {
  // Получаем роли
  await rolesStore.fetchRoles();

  const { action, id: userId } = route.params;
  if (action === 'edit') {
    if (!Number(userId)) router.push('/employee/');

    state.loader = true;
    const user = await usersStore.getUserById(Number(userId));
    state.loader = false;

    updateVariables(user);
  }
});
</script>

<style scoped>
.p-3 label {
  margin: 0px;
  margin-bottom: 0px;
  font-size: 16px;
  color: #000000;
  font-weight: 400;
}
.p-3 input {
  margin: 0px;
  width: auto !important;
}
.flex {
  display: flex;
  align-items: center;
  margin-top: 0px;
}
.flex input {
  margin-left: 5px;
}
.uploadPhoto {
  background: #2b2b2b;
  padding: 4px;
  margin-top: 10px;
  border-radius: 10px;
  cursor: pointer;
  font-weight: bold;
}
.uploadPhoto * {
  cursor: pointer;
}
.uploadPhoto:hover {
  background: #000000;
}
.img-ava-block {
  align-items: center;
  display: flex;
  flex-direction: column;
}
.ava-block > img {
  height: 200px;
  width: 160px;
}

textarea {
  height: 90px;
  width: 400px;
  border: 1px solid #d3d3d3;
  border-radius: 4px;
}
.img-ava-block > img {
  max-width: 260px;
  max-height: 310px;
  margin-top: 30px;
}
.addedit-docks {
  width: max-content;
}
.select-small {
  width: max-content;
  height: 26px;
  padding: 0px;
  font-size: 13px;
  margin-top: 5px;
}
.block > p {
  margin-left: 10px;
}
.block > p input {
  width: 100px;
}
.block {
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
}
.addedit-docks th {
  text-align: start;
}
.editblock-main {
  display: flex;
  flex-direction: row;
  flex-wrap: nowrap;
}
.editblock-main > div {
  margin: 10px;
}
.editblock-main img {
  max-width: 260px;
  max-height: 195px;
}
.img-ava-block {
  max-width: 260px;
}
.toltip {
  display: flex;
  justify-content: center;
  align-items: center;
  background: #1a1a1a;
  color: white;
  height: 250px;
  width: 170px;
  margin-bottom: 115px;
  bottom: 100px;
  padding: 20px;
  text-align: center;
}
.img-ava-block:hover {
  content: attr(href);
}
.pointer-files-to-add {
  height: 100px;
  display: flex;
}
.btn-control {
  height: 70px;
}
.addedit-docks {
  display: flex;
  flex-direction: column;
}
</style>
