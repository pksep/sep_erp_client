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
          v-if="allRoles.length > 0"
          v-model="obj.roles"
        >
          <option v-for="role in allRoles" :key="role" :value="role.id">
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
              <td
                ref="adress"
                v-text="obj.adress"
                style="width: 260px"
                :contenteditable="editTableKontact"
              ></td>
            </tr>
            <tr>
              <th rowspan="1" scope="row">Адрес по прописке</th>
              <td
                ref="adressProps"
                v-text="obj.adressProps"
                :contenteditable="editTableKontact"
              ></td>
            </tr>
            <tr>
              <th rowspan="1" scope="row">Моб. телефон</th>
              <td
                ref="phone"
                v-text="obj.phone"
                :contenteditable="editTableKontact"
              ></td>
            </tr>
            <tr>
              <th rowspan="1" scope="row">Эл. почта</th>
              <td
                ref="email"
                v-text="obj.email"
                :contenteditable="editTableKontact"
              ></td>
            </tr>
          </table>
          <div
            class="btn-control"
            v-if="
              hasRoleAcess('settings', 'changeEverything', 'employees', true)
            "
          >
            <button class="btn-small btn-add" @click="saveContact">
              Сохранить
            </button>
            <button
              class="btn-small"
              @click="
                editIsContac(editTableKontact),
                  (editTableKontact = !editTableKontact)
              "
            >
              {{
                !editTableKontact ? 'Редактировать' : 'Отменить редактирование'
              }}
            </button>
          </div>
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
            v-if="
              hasRoleAcess('settings', 'changeEverything', 'employees', true)
            "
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

    <div
      class="edit-save-block block"
      v-if="hasRoleAcess('settings', 'changeEverything', 'employees', true)"
    >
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
<script>
import { isEmpty, random } from 'lodash';
import { PATH_TO_FILE_CDN } from '@/js/path';
import { mapActions, mapGetters } from 'vuex';
import DatePicterCustom from '@/UI/DatePicter';
import { photoPreloadUrl, showMessage } from '@/js/';
import OpensFile from '@/components/FileBase/OpenFile';
import BaseFileModal from '@/components/FileBase/BaseFilesModal';

export default {
  data() {
    return {
      selectFiles: Object,
      editTableKontact: false,
      urlImg: '',
      imgShow: false,
      avatarFile: null,
      obj: {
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
      },
      id: null,

      itemFiles: null,

      formData: new FormData(),
      keyWhenModalGenerateFileOpen: null,

      file_base: [],
      fileModalKey: null,

      loader: false
    };
  },
  computed: {
    ...mapGetters(['allRoles', 'getSelectedUser', 'hasRoleAcess'])
  },
  components: {
    OpensFile,
    BaseFileModal,
    DatePicterCustom
  },
  methods: {
    ...mapActions([
      'saveUser',
      'fetchRoles',
      'banUserById',
      'updateUser',
      'deleteFIleForUser',
      'getUserById'
    ]),
    file_unmount(val) {
      if (!val) return false;

      this.formData = val.formData;
      for (const data of this.formData.getAll('document')) {
        this.file_base.push(data);
      }
    },
    async saveData() {
      const { tabel, password, login, roles } = this.obj;

      if (tabel && tabel.length > 4)
        return showMessage('', 'Тебель не может быть больше 4-х символов', 'w');
      if (!this.$route.params.action != 'edit' && password?.length < 5)
        return showMessage('', 'Пароль не может быть меньше 5 символов', 'w');
      if (login && login.length < 3)
        return showMessage('', 'Логин не может быть менее 3-х символов', 'w');
      if (!roles)
        return showMessage('', 'Роль должна быть выбрана обязательно!', 'w');
      if (!Number(tabel))
        return showMessage('', 'Тебель должен быть числом', 'e');
      this.saveContact();

      for (const dat in this.obj) {
        const condisions =
          this.$route.params.action === 'edit' && dat === 'password';
        if (condisions) continue;

        this.formData.append(dat, this.obj[dat]);
      }

      if (this.avatarFile) this.formData.append('image', this.avatarFile);

      const documentIds = [];
      this.file_base.forEach(el => el?.id && documentIds.push(el.id));
      this.formData.append('file_base', JSON.stringify(documentIds));

      if (this.$route.params.action == 'edit') {
        this.formData.append('id', this.id);

        const res = await this.updateUser(this.formData);

        setTimeout(() => this.$router.push('/employee'), 4000);
        if (res.ok) {
          return showMessage(
            '',
            'Данные переданны для обработки на сервер',
            'w'
          );
        }

        return showMessage('', 'Произошла ошибка на сервере', 'e');
      }

      this.loader = true;
      const { type, message } = await this.saveUser(this.formData);
      this.loader = false;

      if (type === 'error') return showMessage('Ошибка', message, 'e');

      if (type == 'success') {
        showMessage('Успешно', 'Пользователь успешно создан', 's');
        setTimeout(() => this.$router.push('/employee'), 1000);
      }
    },
    setAvatar(e) {
      this.avatarFile = e.target.files[0];
      photoPreloadUrl(this.avatarFile, res => {
        if (res && res.url) {
          this.imgShow = true;
          this.urlImg = res.url;
        }
      });
    },
    saveContact() {
      this.obj.adress = this.$refs.adress.textContent;
      this.obj.adressProps = this.$refs.adressProps.textContent;
      this.obj.phone = this.$refs.phone.textContent;
      this.obj.email = this.$refs.email.textContent;
    },
    editIsContac(isQ) {
      if (isQ) {
        this.$refs.adress.textContent = this.obj.adress;
        this.$refs.adressProps.textContent = this.obj.adressProps;
        this.$refs.phone.textContent = this.obj.phone;
        this.$refs.email.textContent = this.obj.email;
      }
    },
    async bannedUser() {
      if (isEmpty(this.id))
        return showMessage('', 'Передан пустой ID пользователя', 'w');

      this.loader = true;
      const { message, type } = await this.banUserById(this.getSelectedUser.id);
      this.loader = false;

      showMessage('', message, type);
      setTimeout(() => this.$router.push({ path: `/employee` }), 1000);
    },
    setDocs(dc) {
      this.itemFiles = dc;
      if (isEmpty(this.itemFiles)) return 0;

      this.keyWhenModalGenerateFileOpen = random(10, 999);
    },
    addInBaseFile() {
      this.fileModalKey = random(10, 999);
    },
    unmount_filemodal(file_base) {
      console.log('unmount_filemodal: ', file_base);
      this.file_base = file_base;
    },
    updateVariables(user) {
      this.id = user.id;

      this.obj.adress = user.adress;
      this.obj.adressProps = user.adressProps;
      this.obj.phone = user.phone;
      this.obj.email = user.email;
      this.obj.initial = user.initial;
      this.obj.tabel = user.tabel;
      this.obj.roles = user?.role?.id || null;
      this.obj.dateWork = user.dateWork || '';
      this.obj.dateUnWork = user.dateUnWork || '';
      this.obj.login = user.login;
      this.obj.password = user.password;
      this.obj.birthday = user.birthday;
      this.obj.haracteristic = user.haracteristic;
      this.obj.primetch = user.primetch;
      this.obj.remote_work = user.remote_work;

      this.file_base = user.documents || [];

      for (const doc of this.file_base) {
        if (doc.ava) {
          this.imgShow = true;
          this.urlImg = PATH_TO_FILE_CDN + doc.path;
        }
      }
    }
  },
  async mounted() {
    const { action, id } = this.$route.params;
    this.fetchRoles();
    if (action === 'edit') {
      if (!id) return this.$router.push(`/employee/`);

      this.loader = true;
      const user = await this.getUserById(id);
      this.loader = false;
      this.updateVariables(user);
    }
  }
};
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
