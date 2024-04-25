<template>
  <div>
    <h3>
      {{ $route.params.action == 'edit' ? 'Редактировать' : 'Добавить' }}
      сотрудника
    </h3>

    <div class="block">
      <p class="flex">
        <span>ФИО: </span>
        <input type="text" style="width: 200px" v-model="obj.initial" />
      </p>
      <p class="flex">
        <span>Должность: </span>
        <select
          class="select-small"
          v-if="state.allRoles.length > 0"
          v-model="obj.roles"
        >
          <option v-for="role in state.allRoles" :key="role" :value="role.id">
            {{ role.description }}
          </option>
        </select>
        <select class="select-small" v-else>
          <option>Нет Ролей</option>
        </select>
      </p>
      <p class="flex">
        <span>Табельный номер: </span>
        <input type="text" v-model="obj.tabel" />
      </p>
      <p class="flex">
        <span>Дата приема на работу: </span>
        <DatePicterCustom
          :key="obj.dateWork"
          @unmount="change_date_picter"
          :dateStart="obj.dateWork"
        />
      </p>
      <p class="flex">
        <span>Дата увольнения: </span>
        <DatePicterCustom
          :key="obj.dateUnWork"
          @unmount="change_date_picter"
          :dateStart="obj.dateUnWork"
        />
      </p>
      <p class="flex">
        <span>Логин: </span>
        <input type="text" v-model.trim="obj.login" />
      </p>
      <p class="flex" v-if="$route.params.action !== 'edit'">
        <span>Пароль: </span>
        <input type="text" v-model.trim="obj.password" />
      </p>
      <p class="flex">
        <span>День рождения: </span>
        <DatePicterCustom
          :key="obj.birthday"
          @unmount="change_date_picter"
          :dateStart="obj.birthday"
        />
      </p>
      <p class="p-3 flex">
        <label for="remote_work"> Удаленное подключение </label>
        <input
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
            <tr>
              <th rowspan="1" scope="row" style="width: 250px">
                Постоянный адрес проживания
              </th>
              <td style="width: 260px">
                <input type="text" v-model="obj.adress" />
              </td>
            </tr>
            <tr>
              <th rowspan="1" scope="row">Адрес по прописке</th>
              <td>
                <input type="text" v-model="obj.adressProps" />
              </td>
            </tr>
            <tr>
              <th rowspan="1" scope="row">Моб. телефон</th>
              <td>
                <input type="text" v-model="obj.phone" />
              </td>
            </tr>
            <tr>
              <th rowspan="1" scope="row">Эл. почта</th>
              <td>
                <input type="text" v-model="obj.email" />
              </td>
            </tr>
          </table>
        </div>
        <div class="addedit-docks">
          <h3>Документы</h3>
          <table>
            <tr>
              <th class="width-350" style="width: 520px">Файл</th>
            </tr>
            <tr
              v-for="file in file_base"
              class="td-row"
              @click="setDocs(file)"
              :key="file"
            >
              <td>{{ file.name }}</td>
            </tr>
          </table>
          <div style="height: 50px">
            <FileLoader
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
            <button class="btn-small" @click="addInBaseFile">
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
        ></textarea>
        <h3>Примечание</h3>
        <textarea
          maxlength="250"
          cols="30"
          rows="10"
          v-model="obj.primetch"
        ></textarea>
        <h3>Роль пользователя</h3>
        <h3>История изменений</h3>
      </div>
      <div class="img-ava-block">
        <img :src="urlImg" alt="avatar" v-if="imgShow" />
        <div v-if="!imgShow">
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
        <div v-if="imgShow" class="uploadPhoto">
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
        class="btn-status"
        v-if="$route.params.action == 'edit'"
        @click="bannedUser"
      >
        В архив
      </button>
      <button class="btn-status" @click="$router.push('/employee')">
        Отменить
      </button>
      <button class="btn-status btn-black" @click="saveData">Сохранить</button>
    </div>
    <OpensFile
      :parametrs="itemFiles"
      v-if="keyWhenModalGenerateFileOpen"
      :key="keyWhenModalGenerateFileOpen"
    />
    <BaseFileModal
      v-if="fileModalKey"
      :key="fileModalKey"
      :fileArrModal="file_base"
      @unmount="unmount_filemodal"
    />
    <Loader v-if="loader" />
  </div>
</template>

<script setup>
import { ref, computed, onMounted, reactive } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useStore } from 'vuex';
import DatePicterCustom from '@/UI/DatePicter';
import { photoPreloadUrl, showMessage } from '@/js/';
import OpensFile from '@/components/FileBase/OpenFile';
import BaseFileModal from '@/components/FileBase/BaseFilesModal';
import { isEmpty, random } from 'lodash';
import { PATH_TO_FILE_CDN } from '@/js/path';

const route = useRoute();
const router = useRouter();
const store = useStore();

const state = reactive({
  allRoles: computed(() => store.getters.allRoles),
  hasAcess: computed(() =>
    store.getters.hasRoleAcess(
      'settings',
      'changeEverything',
      'employees',
      true
    )
  )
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

const urlImg = ref('');
const imgShow = ref(false);
const avatarFile = ref(null);
const id = ref(null);
const itemFiles = ref(null);
const formData = ref(new FormData());
const keyWhenModalGenerateFileOpen = ref(null);
const file_base = ref([]);
const fileModalKey = ref(null);
const loader = ref(false);

const file_unmount = val => {
  if (!val) return false;

  formData.value = val.formData;
  for (const data of formData.value.getAll('document')) {
    file_base.value.push(data);
  }
};
/**
 * Сохраняем или обновляем
 */
const saveData = async () => {
  const { action } = route.params;

  if (obj.tabel && obj.tabel.length > 4)
    return showMessage('', 'Тебель не может быть больше 4-х символов', 'w');
  if (!action != 'edit' && obj.password?.length < 5)
    return showMessage('', 'Пароль не может быть меньше 5 символов', 'w');
  if (obj.login && obj.login.length < 3)
    return showMessage('', 'Логин не может быть менее 3-х символов', 'w');
  if (!obj.roles)
    return showMessage('', 'Роль должна быть выбрана обязательно!', 'w');
  if (!obj.initial)
    return showMessage('', 'Введите инициалы пользователя', 'w');
  if (!Number(obj.tabel))
    return showMessage('', 'Тебель должен быть числом', 'e');

  for (const dat in obj) {
    const condisions = action === 'edit' && dat === 'password';
    if (condisions) continue;

    formData.value.append(dat, obj[dat]);
  }

  if (avatarFile.value) formData.value.append('image', avatarFile.value);

  const documentIds = [];
  file_base.value.forEach(el => el?.id && documentIds.push(el.id));
  formData.value.append('file_base', JSON.stringify(documentIds));

  if (action === 'edit') {
    formData.value.append('id', id.value);

    const res = await store.dispatch('updateUser', formData.value);

    setTimeout(() => router.push('/employee/'), 4000);
    if (res.ok) {
      return showMessage('', 'Данные переданны для обработки на сервер', 'w');
    }

    return showMessage('', 'Произошла ошибка на сервере', 'e');
  }

  loader.value = true;
  const { type, message } = await store.dispatch('saveUser', formData.value);
  loader.value = false;

  setTimeout(() => router.push('/employee/'), 1000);

  if (type === 'error') return showMessage('Ошибка', message, 'e');
  showMessage('Успешно', 'Пользователь успешно создан', 's');
};

const setAvatar = e => {
  avatarFile.value = e.target.files[0];
  photoPreloadUrl(avatarFile.value, res => {
    if (res && res.url) {
      imgShow.value = true;
      urlImg.value = res.url;
    }
  });
};

const bannedUser = async () => {
  if (isEmpty(id.value))
    return showMessage('', 'Передан пустой ID пользователя', 'w');

  loader.value = true;
  const { message, type } = await store.dispatch('banUserById', id.value);
  loader.value = false;

  showMessage('', message, type);
  setTimeout(() => router.push('/employee/'), 1000);
};

const setDocs = dc => {
  itemFiles.value = dc;
  if (isEmpty(itemFiles.value)) return 0;

  keyWhenModalGenerateFileOpen.value = random(10, 999);
};

const addInBaseFile = () => {
  fileModalKey.value = random(10, 999);
};

const unmount_filemodal = file_base => {
  file_base.value = file_base;
};

const updateVariables = user => {
  id.value = user.id;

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

  file_base.value = user.documents || [];

  file_base.value.forEach(doc => {
    if (doc.ava) {
      imgShow.value = true;
      urlImg.value = PATH_TO_FILE_CDN + doc.path;
    }
  });
};

onMounted(async () => {
  // Получаем роли
  await store.dispatch('fetchRoles');

  const { action, id: user_id } = route.params;
  if (action === 'edit') {
    if (!Number(user_id)) router.push('/employee/');

    loader.value = true;
    const user = await store.dispatch('getUserById', user_id);
    loader.value = false;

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
