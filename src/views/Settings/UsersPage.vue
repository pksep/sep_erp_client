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
              @click="handleChooseEdit"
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
            <UsersBlock
              v-if="selectUser"
              :type="selectStatus"
              :user="userData"
              @unmount-cancel="handleCancelUser"
              @unmount-save="handleSaveUser"
            />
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
import {
  IUserForm,
  TUsersBlockType
} from '@/components/Users/interfaces/interfaces';
import getFormData from '@/utils/formData/get-form-data';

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
const selectStatus = ref<TUsersBlockType>('show');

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
  selectStatus.value = 'show';
  selectUser.value = users.value.find(user => user.id === id) || null;

  if (id) {
    userData.value = await getUserData(id);
  }
  loader.value = false;
};

const handleChooseEdit = (): void => {
  selectStatus.value = 'edit';
};

const handleCancelUser = (): void => {
  selectStatus.value = 'show';
};

const handleSaveUser = async (
  form: IUserForm,
  fileBaseIds?: number[]
): Promise<void> => {
  // TODO перекидывать в formData

  const formData = getFormData({
    adress: form.adress,
    adressProps: form.adressProps,
    birthday: form.birthday,
    dateWork: form.dateWork,
    email: form.email,
    haracteristic: form.haracteristic,
    id: String(selectUser.value.id),
    initial: form.initial,
    login: form.login,
    phone: form.phone,
    primetch: form.primetch,
    remote_work: String(form.remote_work),
    roles: String(form.rolesId),
    tabel: form.tabel,
    dateUnWork: form.dateUnWork,
    image: ''
  });

  if (fileBaseIds) {
    formData.append('file_base', JSON.stringify(fileBaseIds));
  }

  await usersStore.updateUser(formData);

  selectStatus.value = 'show';
};

const hideConfirm = (): void => {
  isShowConfirm.value = false;
};

const showConfirm = (): void => {
  isShowConfirm.value = true;
};

const getUserData = async (id: number): Promise<IUserData> => {
  const res = await usersStore.getUserById(id);
  res.documents = res.documents.filter(docs => !docs.ban);
  return res;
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
