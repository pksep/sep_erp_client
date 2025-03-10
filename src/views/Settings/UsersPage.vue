<template>
  <div data-testid="UsersPage">
    <div class="table-content" data-testid="UsersPage-EmployeesSection">
      <h3 class="h3-title" data-testid="UsersPage-EmployeesTitle">
        1. Сотрудники
      </h3>
      <UserTableList
        @unmount_user_to_show="userShow"
        @unmount_switch_archive="switchArchive"
        :isLight="true"
        data-testid="UsersPage-UserTableListComponent"
      />
      <div class="btn-control">
        <button
          @click="userBan"
          class="btn-small"
          data-testid="UsersPage-ArchiveButton"
        >
          {{ state.knowGet ? 'В архив' : 'В Активные' }}
        </button>
        <button
          @click="editUser"
          class="btn-small"
          data-testid="UsersPage-EditButton"
        >
          Редактировать
        </button>
        <button
          @click="addUser"
          class="btn-small btn-add"
          data-testid="UsersPage-AddButton"
        >
          Добавить
        </button>
      </div>
    </div>

    <div class="inform-content">
      <h3 class="initial-user" data-testid="UsersPage-Initial-User">
        {{ state.initial }}
        <div>
          <span class="last_online" data-testid="UsersPage-LastOnline-User">
            Заходил в последний раз: {{ state.last_online }}
          </span>
        </div>
      </h3>
      <div class="inform-block" data-testid="UsersPage-InformBlock">
        <div
          class="contact-inform"
          data-testid="UsersPage-InformBlock-ContactInform"
        >
          <div
            class="data-user-form"
            data-testid="UsersPage-ContactInform-DataUserForm"
          >
            <div class="prim" data-testid="UsersPage-DataUserForm-Prim">
              <div class="p-1" data-testid="UsersPage-Prim-P1">
                <p data-testid="UsersPage-Prim-RoleParagraph">
                  <span data-testid="UsersPage-Prim-RoleText">Должность: </span>
                  <input
                    type="text"
                    :value="state.roles"
                    disabled="true"
                    data-testid="UsersPage-Role-Input"
                  />
                </p>
                <p data-testid="UsersPage-Prim-TableNumberParagraph">
                  <span data-testid="UsersPage-Prim-TableNumberText"
                    >Табельный номер:
                  </span>
                  <input
                    type="text"
                    :value="state.tabel"
                    disabled="true"
                    data-testid="UsersPage-Tabel-Input"
                  />
                </p>
              </div>
              <p class="p-2" data-testid="UsersPage-DateWork-Paragraph">
                <span data-testid="UsersPage-DateWork-Text"
                  >Дата приема на работу:
                </span>
                <input
                  data-testid="UsersPage-DateWork-Input"
                  type="text"
                  :value="state.dateWork"
                  disabled="true"
                />
              </p>
              <div class="p-3" data-testid="UsersPage-Prim-P3">
                <p data-testid="UsersPage-Login-Paragraph">
                  <span data-testid="UsersPage-Login-Text">Логин: </span>
                  <input
                    type="text"
                    :value="state.login"
                    disabled="true"
                    data-testid="UsersPage-Login-Input"
                  />
                </p>
                <p data-testid="UsersPage-Birthday-Paragraph">
                  <span data-testid="UsersPage-Birthday-Text"
                    >День рождения:
                  </span>
                  <input
                    type="text"
                    :value="state.birthday"
                    disabled="true"
                    data-testid="UsersPage-Birthday-Input"
                  />
                </p>
                <p data-testid="UsersPage-RemoteWork-Paragraph">
                  <label
                    for="remote_work"
                    disabled="true"
                    data-testid="UsersPage-RemoteWork-Label"
                  >
                    Удаленное подключение
                  </label>
                  <input
                    id="remote_work"
                    data-testid="UsersPage-RemoteWork-Input"
                    type="checkbox"
                    :checked="state.remote_work"
                    disabled="true"
                  />
                </p>
              </div>
              <h3 data-testid="UsersPage-ContactDate-Title">
                Контактные данные
              </h3>
              <p class="p-4" data-testid="UsersPage-Phone-Paragraph">
                <span data-testid="UsersPage-Phone-Text">Моб. телефон: </span>
                <input
                  type="text"
                  :value="state.phone"
                  disabled="true"
                  data-testid="UsersPage-Phone-Input"
                />
              </p>
              <p class="p-5" data-testid="UsersPage-Adress-Paragraph">
                <span data-testid="UsersPage-Adress-Text"
                  >Постоянный адрес проживания:
                </span>
                <input
                  type="text"
                  :value="state.adress"
                  disabled="true"
                  data-testid="UsersPage-Adress-Input"
                />
              </p>
              <p class="p-6" data-testid="UsersPage-AdressProps-Paragraph">
                <span data-testid="UsersPage-AdressProps-Text"
                  >Адрес по прописке:
                </span>
                <input
                  type="text"
                  :value="state.adressProps"
                  disabled="true"
                  data-testid="UsersPage-AdressProps-Input"
                />
              </p>
              <p class="p-6" data-testid="UsersPage-Email-Paragraph">
                <span data-testid="UsersPage-Email-Text">Email: </span>
                <input
                  type="text"
                  :value="state.email"
                  disabled="true"
                  data-testid="UsersPage-Email-Input"
                />
              </p>
            </div>
            <h3 data-testid="UsersPage-Note-Title">Примечание</h3>
            <textarea
              maxlength="250"
              class="textarea-har"
              cols="30"
              rows="10"
              v-text="state.primetch"
              disabled="true"
              data-testid="UsersPage-Note-Textarea"
            ></textarea>
          </div>
        </div>
        <div class="har-inform" data-testid="UsersPage-HarInform">
          <div class="ava-block" data-testid="UsersPage-Image-Block">
            <img
              :src="state.image"
              alt="аватарка"
              data-testid="UsersPage-Image-Logo"
            />
            <h3 data-testid="UsersPage-Role-Title">Роль пользователя</h3>
            <h3 data-testid="UsersPage-TurnOver">Оборот ТМЦ</h3>
          </div>
          <div class="ava-right-block" data-testid="UsersPage-AvaRight-Block">
            <h3
              style="margin-top: 0px"
              data-testid="UsersPage-AvaRight-Characteristic"
            >
              Характеристика
            </h3>
            <textarea
              maxlength="250"
              class="textarea-har"
              cols="30"
              rows="10"
              v-text="state.haracteristic"
              disabled="true"
              data-testid="UsersPage-Characteistic-Textarea"
            ></textarea>
          </div>
        </div>
      </div>
      <div class="working-block" data-testid="UsersPage-WorkingBlock">
        <h3 data-testid="UsersPage-WorkingBlock-Title">
          Объем выполненных работ
        </h3>
        <div
          class="result-work header_block"
          data-testid="UsersPage-DatePicterRange-Block"
        >
          <DatePicterRange data-testid="UsersPage-DatePicterRange" />
        </div>
        <div
          class="scroll-table"
          style="height: 190px; margin-left: 10px"
          data-testid="UsersPage-ScrollTable"
        >
          <table data-testid="UsersPage-ScrollTable-Table">
            <thead data-testid="UsersPage-Table-Thead">
              <tr data-testid="UsersPage-Thead-TableRow">
                <th data-testid="UsersPage-Thead-Date">Дата</th>
                <th data-testid="UsersPage-Thead-Number">№ Заказа</th>
                <th data-testid="UsersPage-Thead-Product">Изделие</th>
                <th data-testid="UsersPage-Thead-Operation">Операция</th>
                <th data-testid="UsersPage-Thead-Norm">Норма ч.</th>
                <th data-testid="UsersPage-Thead-Quantity">Кол-во, ч.</th>
                <th data-testid="UsersPage-Thead-All">Итого, ч.</th>
              </tr>
            </thead>
            <tbody data-testid="UsersPage-Table-TBody">
              <tr
                v-for="iten in 6"
                :key="iten"
                class="td-row"
                :data-testid="`UsersPage-Thead-TableRow${iten}`"
              >
                <td data-testid="UsersPage-TBodyData-Date">13.05.2021</td>
                <td data-testid="UsersPage-TBodyData-Number">18-225</td>
                <td data-testid="UsersPage-TBodyData-Product">
                  Выпрессовщик сайдендблоков ВСГ25
                </td>
                <td data-testid="UsersPage-TBodyData-Operation">
                  Заготовительная
                </td>
                <td data-testid="UsersPage-TBodyData-Norm">5</td>
                <td data-testid="UsersPage-TBodyData-Quantity">4</td>
                <td data-testid="UsersPage-TBodyData-All">8</td>
              </tr>
              <tr data-testid="UsersPage-TBody-TableRowLast">
                <th
                  colspan="5"
                  scope="colgroup"
                  style="border: none"
                  data-testid="UsersPage-TBody-HeadEmpty"
                ></th>
                <th
                  colspan="1"
                  scope="colgroup"
                  data-testid="UsersPage-TBody-HeadAll"
                >
                  Итого, ч:
                </th>
                <th
                  colspan="1"
                  scope="colgroup"
                  data-testid="UsersPage-TBody-HeadNumber"
                >
                  46
                </th>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
    <Loader v-if="state.loader" data-testid="UsersPage-Loader-Component" />
  </div>
</template>
<script setup lang="ts">
import { PATH_TO_FILE_CDN } from '@/utils/path';
import DatePicterRange from '@/UI/DatePicterRange';
import UserTableList from '@/components/Users/UserTableList';
import { showMessage } from '@/utils';
import { reactive } from 'vue';
import { useRouter } from 'vue-router';
import { useUsersStore } from '@/stores/users';
import { dataFormat, timeFormat } from '@sep-erp-server/zod-shared';

const usersStore = useUsersStore();
const router = useRouter();

const state = reactive({
  knowGet: true,
  initial: '',
  tabel: '',
  adress: '',
  adressProps: '',
  dateUnWork: '',
  dateWork: '',
  email: '',
  haracteristic: '',
  image: '',
  login: '',
  password: '',
  phone: '',
  primetch: '',
  birthday: '',
  roles: '',
  id: '',
  documents: [],
  last_online: '',
  remote_work: false,

  span: null,

  loader: false
});

const switchArchive = bools => {
  state.knowGet = bools;
};

const getLastDate = date => {
  const nd = Number(date);
  if (!nd) return 'Очень давно';
  return `${timeFormat(new Date(nd)) + ' ' + dataFormat(new Date(nd))}`;
};

const userShow = async ({ id: _id }) => {
  if (!_id) return false;

  state.loader = true;
  const user = await usersStore.getUserById(_id);
  state.loader = false;

  state.roles = user.role ? user.role.name : '';
  state.initial = user.initial;
  state.tabel = user.tabel;
  state.adress = user.adress;
  state.adressProps = user.adressProps;
  state.dateUnWork = user.dateUnWork;
  state.dateWork = user.dateWork;
  state.email = user.email;
  state.haracteristic = user.haracteristic;
  state.image = PATH_TO_FILE_CDN + user.image;
  state.login = user.login;
  state.password = user.password;
  state.phone = user.phone;
  state.primetch = user.primetch;
  state.birthday = user.birthday;
  state.id = user.id;
  state.documents = user.documents;
  state.last_online = getLastDate(user.last_online);
  state.remote_work = user.remote_work;
};

const userBan = async () => {
  if (!state.id) return showMessage('Ошибка', 'Пользователь не выбран', 'w');

  const mes = await usersStore.banUserById(state.id);
  showMessage('', mes.message, mes.type);

  if (mes.type == 's') {
    state.loader = true;
    await usersStore.getAllUsers({ light: true, checkedCaсhе: false });
    state.loader = false;
  }
};

const editUser = () => {
  if (!state.id) return 0;
  router.push({ path: `/employee/edit/${state.id}` });
};

const addUser = () => {
  router.push({ path: `/employee/add/0` });
};
</script>

<style scoped>
table td:first-child {
  text-align: center;
}
.table-content {
  width: max-content;
}
.container > div {
  display: flex;
  flex-direction: row;
}
.container > div > div:last-child {
  margin-left: 20px;
  display: flex;
  flex-direction: column;
}
.initial-user {
  color: #057dff;
}
.initial-user > div {
  display: flex;
}
.p-1 input {
  width: 70px;
}
.p-1,
.p-3 {
  display: flex;
  flex-wrap: wrap;
}
.p-1 p,
.p-3 p {
  margin-top: 0px;
}
.p-2 input {
  width: 80px;
}
.p-3 input {
  width: 85px;
}
.p-3 label {
  margin: 0px;
  margin-bottom: 0px;
  font-size: 16px;
  color: #000000;
  font-weight: 400;
}
.p-3 input {
  margin: 0px;
  width: auto;
}
.p-4 input {
  width: 140px;
}
.p-5 input {
  width: 140px;
}
.p-5,
.p-6,
.p-4 {
  display: flex;
  justify-content: space-between;
}
.p-6 input {
  width: 140px;
}
input {
  margin-left: 4px;
  margin-right: 4px;
  border: 1px solid #d3d3d3;
  border-radius: 4px;
}
textarea {
  height: 90px;
  width: 400px;
  border: 1px solid #d3d3d3;
  border-radius: 4px;
}
.inform-block {
  display: flex;
  flex-direction: row;
}
.prim {
  border: 1px solid #d3d3d3;
  border-radius: 4px;
  padding: 8px;
}
.prim > p {
  font-size: 14px;
}
.tabel-td {
  width: 60px;
}
.har-inform {
  padding: 2px;
  display: flex;
  flex-wrap: nowrap;
}
.textarea-har {
  width: 300px;
  height: 80px;
}
.ava-block {
  width: 260px;
}
.ava-block > img {
  max-width: 260px;
}
.har-inform > div {
  margin-left: 10px;
}
.har-inform > div:last-child {
  margin-left: 30px;
  width: 300px;
}
.har-inform table {
  width: 300px;
}
.har-inform button {
  margin: 5px;
  float: right;
}
.working-block {
  width: max-content;
}
table {
  margin-top: 0px;
}
.type-issue > span {
  font-size: 15px;
}
.type-issue {
  display: flex;
  justify-content: flex-end;
}
.h3-title {
  float: left;
  user-select: none;
}
.last_online {
  color: #3e3e3e;
  font-size: 11px;
}
</style>
