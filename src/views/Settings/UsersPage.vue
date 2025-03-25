<template>
  <BasePage class="users-page">
    <template #title>{{ $t('settings.staff') }}</template>

    <template #default>
      <div class="users-page__content">
        <div class="users-page__column">
          <div class="users-page__list-wrapper">
            <div class="users-page__list-title">{{ $t('settings.staff') }}</div>
            <UserTableListNew
              :users
              :searchStr
              class="users-page__table"
              @unmount-scroll="handleScrollTable"
              @unmount-search="handleSearchTable"
              @unmount-intersaction="handleIntersection"
              @unmount-choose="handleChoose"
            />
            <!-- <YTable class="users-page__list">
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
            </YTable> -->
          </div>

          <div class="users-page__buttons">
            <YButton
              class="users-page__button"
              data-testid="UsersPage-Content-Buttons-Button-1"
            >
              <template #left-icon>
                <YIcon
                  :width="16"
                  :height="16"
                  name="plus"
                  data-testid="UsersPage-Content-Buttons-Button-1-Icon"
                />
              </template>

              <template #default> Создать тип</template>
            </YButton>

            <YButton
              :disabled="!isUserChoosen"
              class="users-page__button"
              data-testid="UsersPage-Content-Buttons-Button-3"
            >
              <template #left-icon>
                <YIcon
                  :width="16"
                  :height="16"
                  name="editing"
                  data-testid="UsersPage-Content-Buttons-Button-2-Icon"
                />
              </template>

              <template #default> Редактировать</template>
            </YButton>

            <YButton
              :disabled="!isUserChoosen"
              class="users-page__button"
              data-testid="UsersPage-Content-Buttons-Button-4"
              @click="showConfirm"
            >
              <template #left-icon>
                <YIcon
                  :width="16"
                  :height="16"
                  name="archive"
                  data-testid="UsersPage-Content-Buttons-Button-2-Icon"
                />
              </template>

              <template #default> Архив</template>
            </YButton>
          </div>
        </div>
        <div class="users-page__column">
          <Transition name="profile">
            <UsersBlock v-if="selectUser" :user="userData" />
          </Transition>
        </div>
      </div>

      <ModalConfirm
        v-if="isShowConfirm"
        @unmount-close="hideConfirm"
        @unmount-confirm="banUser"
      >
        Вы уверены, что хотите перенести сотрудника “{{ selectUser.initial }}”в
        архив?
      </ModalConfirm>

      <Loader v-if="loader" />
    </template>
  </BasePage>
</template>
<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { useUsersStore } from '@/stores/users';
import { useAuthStore } from '@/stores/auth';
import BasePage from '@/components/BasePage/BasePage.vue';
import UserTableListNew from '@/components/Users/UserTableListNew.vue';
import useUsersTable from '@/extensions/use-users-table';
import { IUser, IUserData } from '@/stores/interfaces/users';
import ModalConfirm from '@/UI/ModalConfirm.vue';
import { showMessage } from '@/utils';
import UsersBlock from '@/components/Users/UsersBlock.vue';

const {
  callPagination,
  users,
  searchStr,
  totalCount,
  paginationFetch,
  fetchUsersWithPagination
} = useUsersTable();

const usersStore = useUsersStore();
const authStore = useAuthStore();

const loader = ref<boolean>(false);
const selectUser = ref<IUser | null>(null);
const userData = ref<IUserData | null>(null);
const isIntersection = ref<boolean>(false);
const isUserChoosen = computed(() => Boolean(selectUser.value));
const isShowConfirm = ref<boolean>(false);

const { pause, resume } = watch(isIntersection, () => {
  if (isIntersection.value && totalCount.value > users.value.length)
    paginationFetch();
});

const handleScrollTable = (e: Event): void => callPagination(e);

const handleSearchTable = (value: string): void => {
  searchStr.value = value;
};

const handleIntersection = (): void => {
  isIntersection.value = true;
};

const handleChoose = async (id: number | null): Promise<void> => {
  loader.value = true;
  selectUser.value = users.value.find(user => user.id === id) || null;

  if (id) {
    userData.value = await getUserData(id);
  }
  loader.value = false;
};

const hideConfirm = (): void => {
  isShowConfirm.value = false;
};

const showConfirm = (): void => {
  isShowConfirm.value = true;
};

const getUserData = async (id: number): Promise<IUserData> => {
  return await usersStore.getUserById(id);
};

const banUser = async (): Promise<void> => {
  if (!selectUser.value) showMessage('', 'Пользователь не выбран', 'w');
  loader.value = true;

  const mes = await usersStore.banUserById(selectUser.value.id);
  showMessage('', mes.message, mes.type);
  authStore.removeSession(selectUser.value.id);

  if (mes.type == 's') {
    users.value = users.value.filter(user => user.id !== selectUser.value.id);
  }

  loader.value = false;

  hideConfirm();
};

onMounted(async () => {
  loader.value = true;
  pause();
  await fetchUsersWithPagination();
  isIntersection.value = false;
  resume();
  loader.value = false;
});

// const router = useRouter();

// const state = reactive({
//   knowGet: true,
//   initial: '',
//   tabel: '',
//   adress: '',
//   adressProps: '',
//   dateUnWork: '',
//   dateWork: '',
//   email: '',
//   haracteristic: '',
//   image: '',
//   login: '',
//   password: '',
//   phone: '',
//   primetch: '',
//   birthday: '',
//   roles: '',
//   id: '',
//   documents: [],
//   last_online: '',
//   remote_work: false,

//   span: null,

//   loader: false
// });

// const switchArchive = bools => {
//   state.knowGet = bools;
// };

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
::v-deep(.users-page__table) {
  --table-body-max-height: 56vh;
}

.users-page__content {
  display: flex;
  gap: 20px;
}

.users-page__column {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 10px;
  border-radius: 5px;
  overflow: hidden;
}

.users-page__column:first-child {
  max-width: 47.144592953%;
}

.users-page__list-wrapper {
  padding: 15px 3px 12px 12px;

  display: flex;
  flex-direction: column;
  gap: 15px;

  border-radius: 5px;
  background-color: var(--white);
}

.users-page__list-title {
  align-self: center;
  color: var(--blue1);
  font-weight: 700;
}

.users-page__buttons {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.users-page__button {
  padding: 10.5px 13px;
}

.profile-enter-active,
.profile-leave-active {
  transition: all 0.2s ease;
}
.profile-enter-from,
.profile-leave-to {
  opacity: 0;
}
.profile-enter-to,
.profile-leave-from {
  opacity: 1;
}
</style>
