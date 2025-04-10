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
              @unmount-scroll="unmontsScrollTable"
              @unmount-search="unmountsSearchTable"
              @unmount-intersaction="unmountsIntersection"
              @unmount-choose="unmountsChoose"
            />
          </div>

          <div class="users-page__buttons">
            <YButton
              class="users-page__button"
              data-testid="UsersPage-Content-Buttons-Button-1"
              :disabled="!state.hasAccess"
              @click="unmountsChooseCreate"
            >
              <template #left-icon>
                <YIcon
                  :width="16"
                  :height="16"
                  name="plus16"
                  class="users-page__button-icon"
                  data-testid="UsersPage-Content-Buttons-Button-1-Icon"
                />
              </template>

              <template #default> Добавить </template>
            </YButton>

            <YButton
              :disabled="!state.isUserChoosen || !state.hasAccess"
              class="users-page__button"
              data-testid="UsersPage-Content-Buttons-Button-3"
              @click="unmountsChooseEdit"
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
              :disabled="!state.isUserChoosen || !state.hasAccess"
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
              v-if="state.selectUser || state.selectStatus === 'create'"
              :type="state.selectStatus"
              :user="state.userData"
              @unmount-cancel="handleCancelUser"
              @unmount-save="handleSaveUser"
            />
          </Transition>
        </div>
      </div>

      <ModalConfirm
        v-if="state.isShowConfirm"
        @unmount-close="hideConfirm"
        @unmount-confirm="banUser"
      >
        Вы уверены, что хотите перенести сотрудника “{{
          state.selectUser.initial
        }}”в архив?
      </ModalConfirm>

      <Loader v-if="state.loader" />
    </template>
  </BasePage>
</template>
<script setup lang="ts">
import { computed, onMounted, reactive, watch } from 'vue';
import { useUsersStore } from '@/stores/users';
import { useAuthStore } from '@/stores/auth';
import BasePage from '@/components/BasePage/BasePage';
import UserTableListNew from '@/components/Users/UserTableListNew';
import useUsersTable from '@/extensions/users/use-users-table';
import { IFullUser, IUser, IUserData } from '@/stores/interfaces/users';
import ModalConfirm from '@/UI/ModalConfirm';
import { showMessage } from '@/utils';
import UsersBlock from '@/components/Users/UsersBlock';
import {
  IUserForm,
  IUsersBlockFiles,
  TUsersBlockType
} from '@/components/Users/interfaces/interfaces';
import getFormData from '@/utils/formData/get-form-data';
import { useFilesStore } from '@/stores/files';
import { IFile } from '@/stores/interfaces/files';
import { ComputedRef } from 'vue';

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
const filesStore = useFilesStore();

const state = reactive<{
  loader: boolean;
  selectUser: IUser | null;
  userData: IUserData | null;
  isIntersection: boolean;
  isShowConfirm: boolean;
  selectStatus: TUsersBlockType;
  isUserChoosen: ComputedRef<boolean>;
  hasAccess: ComputedRef<boolean>;
  totalCount: ComputedRef<number>;
  users: ComputedRef<IFullUser[]>;
}>({
  loader: false,
  selectUser: null,
  selectStatus: 'show',
  hasAccess: authStore.hasRoleAccess(
    'settings',
    'changeEverything',
    'employees',
    true
  ),
  isIntersection: false,
  isShowConfirm: false,
  isUserChoosen: computed(() => Boolean(state.selectUser)),
  userData: null,
  totalCount: computed(() => totalCount.value),
  users: computed(() => users.value)
});

const { pause, resume } = watch(
  () => state.isIntersection,
  () => {
    if (state.isIntersection && state.totalCount > state.users.length)
      paginationFetch();
  }
);

const unmontsScrollTable = (e: Event): void => callPagination(e);

const unmountsSearchTable = (value: string): void => {
  searchStr.value = value;
};

const unmountsIntersection = (): void => {
  state.isIntersection = true;
};

const unmountsChoose = async (id: number | null): Promise<void> => {
  state.loader = true;
  state.selectStatus = 'show';
  state.selectUser = users.value.find(user => user.id === id) || null;

  if (id) {
    state.userData = await getUserData(id);
  }
  state.loader = false;
};

const unmountsChooseEdit = (): void => {
  state.selectStatus = 'edit';
};

const unmountsChooseCreate = (): void => {
  state.selectStatus = 'create';
};

const handleCancelUser = (): void => {
  state.selectStatus = 'show';
};

const handleSaveUser = async (
  form: IUserForm,
  files?: IUsersBlockFiles
): Promise<void> => {
  if (!state.hasAccess) {
    showMessage('', 'У вас нет прав для данного действия', 'w');

    return;
  }

  state.loader = true;
  const formData = getFormData({
    birthday: form.birthday,
    dateWork: form.dateWork,
    haracteristic: form.haracteristic,
    initial: form.initial,
    login: form.login,
    primetch: form.primetch,
    remoteWork: JSON.stringify(form.remote_work),
    roles: String(form.rolesId),
    tabel: form.tabel,
    dateUnWork: form.dateUnWork,
    requisites: JSON.stringify(form.requisites)
  });

  if (files.avatar) {
    const imageData = new FormData();
    imageData.append('document', files.avatar);
    imageData.append(
      'docs',
      JSON.stringify([
        {
          type: '',
          version: 1,
          description: '',
          name: files.avatar.name,
          newVersion: false,
          ava: true
        }
      ])
    );

    const res = await saveFiles(imageData);

    if (res[0]) {
      const idImage = res[0].id;
      formData.append('imageId', String(idImage));
    }
  } else {
    if (state.selectStatus === 'create') {
      formData.append('imageId', '0');
    }
  }

  if (files.filebase) {
    formData.append('documentIds', JSON.stringify(files.filebase));
  }

  if (state.selectStatus === 'edit') {
    if (form.newPassword) {
      formData.append('new_password', form.newPassword);
    }

    formData.append('id', String(state.selectUser.id));

    if (files.saveFiles) {
      const res = await saveFiles(files.saveFiles);
      const newIds = res.map(file => file.id);
      formData.delete('documentIds');

      if (files.filebase) {
        formData.append(
          'documentIds',
          JSON.stringify(files.filebase.concat(newIds))
        );
      }
    }

    const res = await usersStore.updateUser(formData);

    if (res) {
      const newUser = await usersStore.getUserById(res.id);
      const user = state.users.find(user => user.id === state.selectUser.id);
      if (user) {
        Object.assign(user, newUser);
      }

      state.userData = newUser;
    }
  } else if (state.selectStatus === 'create') {
    if (form.newPassword) {
      formData.append('password', form.newPassword);
    }
    const res = await usersStore.saveUser(formData);
    if (res.result) {
      if (files.saveFiles) await saveFiles(files.saveFiles);
      const newUser = await usersStore.getUserById(res.result.id);
      users.value.push(newUser);
    }
  }

  if (files.deleteFiles) await deleteFiles(files.deleteFiles);

  state.selectStatus = 'show';
  state.loader = false;
};

const hideConfirm = (): void => {
  state.isShowConfirm = false;
};

const showConfirm = (): void => {
  state.isShowConfirm = true;
};

const saveFiles = async (formData: FormData): Promise<IFile[]> => {
  const res = await filesStore.pushDocuments(formData);
  return res;
};

const deleteFiles = async (files: IFile[]): Promise<void> => {
  const requests = [];
  files.forEach(file => {
    requests.push(usersStore.removeFileToUser(state.selectUser.id, file.id));
  });
  await Promise.all(requests);
};

const getUserData = async (id: number): Promise<IUserData> => {
  const res = await usersStore.getUserById(id);
  res.documents = res.documents.filter(docs => !docs.ban);
  return res;
};

const banUser = async (): Promise<void> => {
  if (!state.selectUser) showMessage('', 'Пользователь не выбран', 'w');
  state.loader = true;

  const mes = await usersStore.banUserById(state.selectUser.id);
  showMessage('', mes.message, mes.type);
  authStore.removeSession(state.selectUser.id);

  if (mes.type == 's') {
    users.value = users.value.filter(user => user.id !== state.selectUser.id);
  }

  state.selectUser = null;
  state.loader = false;

  hideConfirm();
};

onMounted(async () => {
  state.loader = true;
  pause();
  await fetchUsersWithPagination();
  state.isIntersection = false;
  resume();
  state.loader = false;
});
</script>

<style scoped>
:global(body) {
  overflow-y: scroll;
}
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
  /* overflow: hidden; */
}

.users-page__column:first-child {
  max-width: 35.528700906%;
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

.users-page__button-icon {
  display: flex;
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
