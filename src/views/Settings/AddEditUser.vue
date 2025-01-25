`
<template>
  <div>
    <h3 data-testid="AddEditUser-Title-UserAction">
      {{ $route.params.action == 'edit' ? 'Редактировать' : 'Добавить' }}
      сотрудника
    </h3>

    <div class="block">
      <p class="flex">
        <span>ФИО: </span>
        <input
          data-testid="AddEditUser-Input-Initial"
          type="text"
          style="width: 200px"
          v-model="obj.initial"
        />
      </p>
      <p class="flex">
        <span>Должность: </span>
        <select
          data-testid="AddEditUser-Select-Roles"
          class="select-small"
          v-if="state.allRoles.length > 0"
          v-model="obj.roles"
        >
          <option v-for="role in state.allRoles" :key="role" :value="role.id">
            {{ role.name }}
          </option>
        </select>
        <select
          data-testid="AddEditUser-Select-NoRoles"
          class="select-small"
          v-else
        >
          <option>Нет Ролей</option>
        </select>
      </p>
      <p class="flex">
        <span>Табельный номер: </span>
        <input
          data-testid="AddEditUser-Input-Tabel"
          type="text"
          v-model="obj.tabel"
        />
      </p>
      <p class="flex">
        <span>Дата приема на работу: </span>
        <DatePicterCustom
          data-testid="AddEditUser-Component-DatePicterCustom-DateWork"
          :key="obj.dateWork"
          @unmount="result => (obj.dateWork = result)"
          :dateStart="obj.dateWork"
        />
      </p>
      <p class="flex">
        <span>Дата увольнения: </span>
        <DatePicterCustom
          data-testid="AddEditUser-Component-DatePicterCustom-DateUnWork"
          :key="obj.dateUnWork"
          @unmount="result => (obj.dateUnWork = result)"
          :dateStart="obj.dateUnWork"
        />
      </p>
      <p class="flex">
        <span>Логин: </span>
        <input
          data-testid="AddEditUser-Input-Login"
          type="text"
          v-model.trim="obj.login"
        />
      </p>
      <p class="flex" v-if="route.params.action !== 'edit'">
        <span>Пароль: </span>
        <input
          data-testid="AddEditUser-Input-Password"
          type="text"
          v-model.trim="obj.password"
        />
      </p>
      <p class="flex" v-if="route.params.action === 'edit'">
        <span>Новый пароль: </span>
        <input
          data-testid="AddEditUser-Input-NewPassword"
          type="text"
          v-model.trim="state.newPassword"
        />
      </p>
      <p class="flex">
        <span>День рождения: </span>
        <DatePicterCustom
          data-testid="AddEditUser-Component-DatePicterCustom-Birthday"
          :key="obj.birthday"
          @unmount="result => (obj.birthday = result)"
          :dateStart="obj.birthday"
        />
      </p>
      <p class="p-3 flex">
        <label for="remote_work"> Удаленное подключение </label>
        <input
          data-testid="AddEditUser-Checkbox-RemoteWork"
          id="remote_work"
          type="checkbox"
          v-model="obj.remote_work"
          :checked="obj.remote_work"
        />
      </p>
    </div>

    <div class="editblock-main">
      <div class="left-cont">
        <div class="addedit-docks">
          <h3>Контактные данные</h3>
          <table>
            <thead>
              <tr>
                <th rowspan="1" scope="row" style="width: 250px">
                  Постоянный адрес проживания
                </th>
                <td style="width: 260px">
                  <input
                    data-testid="AddEditUser-Input-Adress"
                    type="text"
                    v-model="obj.adress"
                  />
                </td>
              </tr>
              <tr>
                <th rowspan="1" scope="row">Адрес по прописке</th>
                <td>
                  <input
                    data-testid="AddEditUser-Input-AdressProps"
                    type="text"
                    v-model="obj.adressProps"
                  />
                </td>
              </tr>
              <tr>
                <th rowspan="1" scope="row">Моб. телефон</th>
                <td>
                  <input
                    data-testid="AddEditUser-Input-Phone"
                    type="text"
                    v-model="obj.phone"
                  />
                </td>
              </tr>
              <tr>
                <th rowspan="1" scope="row">Эл. почта</th>
                <td>
                  <input
                    data-testid="AddEditUser-Input-Email"
                    type="text"
                    v-model="obj.email"
                  />
                </td>
              </tr>
            </thead>
          </table>
        </div>
        <div class="addedit-docks">
          <h3>Документы</h3>
          <table>
            <thead>
              <tr>
                <th class="width-350" style="width: 520px">Файл</th>
              </tr>
            </thead>
            <tbody>
              <tr
                data-testid="AddEditUser-TableRow-File"
                v-for="file in state.file_base"
                class="td-row"
                @click="setDocs(file)"
                :key="file"
              >
                <td>{{ file.name }}</td>
              </tr>
            </tbody>
          </table>
          <div style="height: 50px">
            <FileLoader
              data-testid="AddEditUser-Component-FileLoader"
              :typeGetFile="'getfile'"
              :return_form_data="'false'"
              @unmount="file_unmount"
            />
          </div>
          <div
            class="btn-control"
            style="margin-top: 100px"
            v-if="state.hasAcess"
          >
            <button
              data-testid="AddEditUser-Button-AddInBaseFile"
              class="btn-small"
              @click="addInBaseFile"
            >
              Добавить из базы
            </button>
          </div>
        </div>
      </div>

      <div class="center-cont">
        <h3>Характеристика</h3>
        <textarea
          maxlength="250"
          cols="30"
          rows="10"
          v-model="obj.haracteristic"
          data-testid="AddEditUser-Textarea-Characteristic"
        ></textarea>
        <h3>Примечание</h3>
        <textarea
          maxlength="250"
          cols="30"
          rows="10"
          v-model="obj.primetch"
          data-testid="AddEditUser-Textarea-Primetch"
        ></textarea>
        <h3>Роль пользователя</h3>
        <h3>История изменений</h3>
      </div>
      <div class="img-ava-block">
        <img
          :src="state.urlImg"
          alt="avatar"
          v-if="state.imgShow"
          data-testid="AddEditUser-Image-Avatar"
        />
        <div v-if="!state.imgShow">
          <label for="avatarFile" class="toltip"
            >Нажмите чтобы загрузить фото</label
          >
          <input
            type="file"
            @change="e => setAvatar(e)"
            id="avatarFile"
            style="display: none"
          />
        </div>
        <div v-if="state.imgShow" class="uploadPhoto">
          <label for="avatarFile2">Изменить фото</label>
          <input
            type="file"
            @change="e => setAvatar(e)"
            id="avatarFile2"
            style="display: none"
          />
        </div>
      </div>
    </div>

    <div class="edit-save-block block" v-if="state.hasAcess">
      <button
        data-testid="AddEditUser-Button-BannedUser"
        class="btn-status"
        v-if="route.params.action == 'edit'"
        @click="bannedUser"
      >
        В архив
      </button>
      <button
        data-testid="AddEditUser-Button-Cancel"
        class="btn-status"
        @click="$router.push('/employee')"
      >
        Отменить
      </button>
      <button
        data-testid="AddEditUser-Button-Save"
        class="btn-status btn-black"
        @click="saveData"
      >
        Сохранить
      </button>
    </div>
    <ModalOpenFile
      data-testid="AddEditUser-Component-ModalOpenFile"
      :parametrs="state.itemFiles"
      v-if="state.keyWhenModalGenerateFileOpen"
      :key="state.keyWhenModalGenerateFileOpen"
    />
    <ModalBaseFiles
      data-testid="AddEditUser-Component-ModalBaseFiles"
      v-if="state.fileModalKey"
      :key="state.fileModalKey"
      :fileArrModal="state.file_base"
      @unmount="unmount_filemodal"
    />
    <Loader data-testid="AddEditUser-Component-Loader" v-if="state.loader" />
  </div>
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
  if (!(action != 'edit') && obj.password?.length < 5)
    return showMessage('', 'Пароль не может быть меньше 5 символов', 'w');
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
    state.newPassword?.length < 5 &&
    state.newPassword?.length > 0
  )
    return showMessage('', 'Новый пароль не может быть меньше 5 символов', 'w');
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

const unmount_filemodal = file_base => {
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

  const { action, id: user_id } = route.params;
  if (action === 'edit') {
    if (!Number(user_id)) router.push('/employee/');

    state.loader = true;
    const user = await usersStore.getUserById(user_id.toString());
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
