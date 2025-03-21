<template>
  <BasePage class="users-page">
    <template #title>{{ $t('settings.staff') }}</template>

    <template #default>
      <div class="users-page__content">
        <div class="users-page__column">
          <div class="users-page__list-wrapper">
            <div class="users-page__list-title"></div>
            <YTable class="users-page__list">
              <template #head>
                <YHeadTableRow class="users-page__head-row">
                  <YTableTh class="users-page__th">
                    {{ $t('staff.table.headers.tabel') }}
                  </YTableTh>
                  <YTableTh class="users-page__th">
                    {{ $t('staff.table.headers.jobTitle') }}
                  </YTableTh>
                  <YTableTh class="users-page__th">
                    {{ $t('staff.table.headers.remote') }}
                  </YTableTh>
                  <YTableTh class="users-page__th">
                    {{ $t('staff.table.headers.fullName') }}
                  </YTableTh>
                </YHeadTableRow>
              </template>

              <template #search>
                <YSearch />
              </template>
              <template #body>
                <YTableRow class="users-page__row">
                  <YTableTd class="users-page__td"></YTableTd>
                  <YTableTd class="users-page__td"></YTableTd>
                  <YTableTd class="users-page__td"></YTableTd>
                  <YTableTd class="users-page__td"></YTableTd>
                </YTableRow>
              </template>
            </YTable>

            <UserTableList
              @unmount_user_to_show="userShow"
              @unmount_switch_archive="switchArchive"
              :isLight="true"
            />
          </div>
        </div>
      </div>
      <!-- <div class="table-content">
        <h3 class="h3-title">1. Сотрудники</h3>
       

        <div class="btn-control">
          <button @click="userBan" class="btn-small">
            {{ state.knowGet ? 'В архив' : 'В Активные' }}
          </button>
          <button @click="editUser" class="btn-small">Редактировать</button>
          <button @click="addUser" class="btn-small btn-add">Добавить</button>
        </div>
      </div>

      <div class="inform-content">
        <h3 class="initial-user">
          {{ state.initial }}
          <div>
            <span class="last_online"
              >Заходил в последний раз: {{ state.last_online }}</span
            >
          </div>
        </h3>
        <div class="inform-block">
          <div class="contact-inform">
            <div class="data-user-form">
              <div class="prim">
                <div class="p-1">
                  <p>
                    <span>Должность: </span>
                    <input type="text" :value="state.roles" disabled="true" />
                  </p>
                  <p>
                    <span>Табельный номер: </span>
                    <input type="text" :value="state.tabel" disabled="true" />
                  </p>
                </div>
                <p class="p-2">
                  <span>Дата приема на работу: </span>
                  <input type="text" :value="state.dateWork" disabled="true" />
                </p>
                <div class="p-3">
                  <p>
                    <span>Логин: </span>
                    <input type="text" :value="state.login" disabled="true" />
                  </p>
                  <p>
                    <span>День рождения: </span>
                    <input
                      type="text"
                      :value="state.birthday"
                      disabled="true"
                    />
                  </p>
                  <p>
                    <label for="remote_work" disabled="true">
                      Удаленное подключение
                    </label>
                    <input
                      id="remote_work"
                      type="checkbox"
                      :checked="state.remote_work"
                      disabled="true"
                    />
                  </p>
                </div>
                <h3>Контактные данные</h3>
                <p class="p-4">
                  <span>Моб. телефон: </span>
                  <input type="text" :value="state.phone" disabled="true" />
                </p>
                <p class="p-5">
                  <span>Постоянный адрес проживания: </span>
                  <input type="text" :value="state.adress" disabled="true" />
                </p>
                <p class="p-6">
                  <span>Адрес по прописке: </span>
                  <input
                    type="text"
                    :value="state.adressProps"
                    disabled="true"
                  />
                </p>
                <p class="p-6">
                  <span>Email: </span>
                  <input type="text" :value="state.email" disabled="true" />
                </p>
              </div>
              <h3>Примечание</h3>
              <textarea
                maxlength="250"
                class="textarea-har"
                cols="30"
                rows="10"
                v-text="state.primetch"
                disabled="true"
              ></textarea>
            </div>
          </div>
          <div class="har-inform">
            <div class="ava-block">
              <img :src="state.image" alt="аватарка" />
              <h3>Роль пользователя</h3>
              <h3>Оборот ТМЦ</h3>
            </div>
            <div class="ava-right-block">
              <h3 style="margin-top: 0px">Характеристика</h3>
              <textarea
                maxlength="250"
                class="textarea-har"
                cols="30"
                rows="10"
                v-text="state.haracteristic"
                disabled="true"
              ></textarea>
            </div>
          </div>
        </div>
        <div class="working-block">
          <h3>Объем выполненных работ</h3>
          <div class="result-work header_block">
            <DatePicterRange />
          </div>
          <div class="scroll-table" style="height: 190px; margin-left: 10px">
            <table>
              <thead>
                <tr>
                  <th>Дата</th>
                  <th>№ Заказа</th>
                  <th>Изделие</th>
                  <th>Операция</th>
                  <th>Норма ч.</th>
                  <th>Кол-во, ч.</th>
                  <th>Итого, ч.</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="iten in 6" :key="iten" class="td-row">
                  <td>13.05.2021</td>
                  <td>18-225</td>
                  <td>Выпрессовщик сайдендблоков ВСГ25</td>
                  <td>Заготовительная</td>
                  <td>5</td>
                  <td>4</td>
                  <td>8</td>
                </tr>
                <tr>
                  <th colspan="5" scope="colgroup" style="border: none"></th>
                  <th colspan="1" scope="colgroup">Итого, ч:</th>
                  <th colspan="1" scope="colgroup">46</th>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div> -->
      <Loader v-if="state.loader" />
    </template>
  </BasePage>
</template>
<script setup lang="ts">
// import { PATH_TO_FILE_CDN } from '@/utils/path';
// import DatePicterRange from '@/UI/DatePicterRange';
// import UserTableList from '@/components/Users/UserTableList';
// import { showMessage } from '@/utils';
import { reactive } from 'vue';
import { useRouter } from 'vue-router';
import { useUsersStore } from '@/stores/users';
import { useAuthStore } from '@/stores/auth';
// import { dataFormat, timeFormat } from '@sep-erp-server/zod-shared';
import BasePage from '@/components/BasePage/BasePage.vue';

const usersStore = useUsersStore();
const authStore = useAuthStore();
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

// const getLastDate = date => {
//   const nd = Number(date);
//   if (!nd) return 'Очень давно';
//   return `${timeFormat(new Date(nd)) + ' ' + dataFormat(new Date(nd))}`;
// };

// const userShow = async ({ id: _id }) => {
//   if (!_id) return false;

//   state.loader = true;
//   const user = await usersStore.getUserById(_id);
//   state.loader = false;

//   state.roles = user.role ? user.role.name : '';
//   state.initial = user.initial;
//   state.tabel = user.tabel;
//   state.adress = user.adress;
//   state.adressProps = user.adressProps;
//   state.dateUnWork = user.dateUnWork;
//   state.dateWork = user.dateWork;
//   state.email = user.email;
//   state.haracteristic = user.haracteristic;
//   state.image = PATH_TO_FILE_CDN + user.image;
//   state.login = user.login;
//   state.password = user.password;
//   state.phone = user.phone;
//   state.primetch = user.primetch;
//   state.birthday = user.birthday;
//   state.id = user.id;
//   state.documents = user.documents;
//   state.last_online = getLastDate(user.last_online);
//   state.remote_work = user.remote_work;
// };

// const userBan = async () => {
//   if (!state.id) return showMessage('Ошибка', 'Пользователь не выбран', 'w');

//   const mes = await usersStore.banUserById(state.id);
//   showMessage('', mes.message, mes.type);
//   authStore.removeSession(state.id);

//   if (mes.type == 's') {
//     state.loader = true;
//     await usersStore.getAllUsers({ light: true, checked_caсhе: false });
//     state.loader = false;
//   }
// };

// const editUser = () => {
//   if (!state.id) return 0;
//   router.push({ path: `/employee/edit/${state.id}` });
// };

// const addUser = () => {
//   router.push({ path: `/employee/add/0` });
// };
</script>

<style scoped>
/* table td:first-child {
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
} */
</style>
