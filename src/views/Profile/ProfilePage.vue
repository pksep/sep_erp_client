<template>
  <BasePage
    class="profile-page"
    data-testid="ProfilePage"
    data-tour-id="ProfilePage-Main"
    @unmount-support="startThisTour"
  >
    <template #title>{{ $tt('views.profile') }}</template>

    <template #default>
      <div class="profile-page__sections">
        <UsersBlock
          class="profile-page__user-block"
          data-testid="ProfilePage-UserBlock"
          data-tour-id="ProfilePage-UserBlock"
          type="edit"
          :is-fetch-error="state.isFetchError"
          :is-loading="state.loader"
          :save-permission="ACCOUNT_PROFILE_UPDATE_PERMISSION"
          :user="state.userData"
          @unmount-refresh="loadProfileData"
          @unmount-save="unmountsSaveUser"
        />
        <DeviceSessions
          v-if="Number(route.params.id) === authStore.getAuth?.id"
        />
      </div>
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import BasePage from '@/components/BasePage/BasePage.vue';
import {
  IUserForm,
  IUsersBlockFiles
} from '@/components/Users/interfaces/interfaces';
import UsersBlock from '@/components/Users/UsersBlock.vue';
import DeviceSessions from './DeviceSessions.vue';
import { useAuthStore } from '@/stores/auth';
import { usePermissionsStore } from '@/stores/permissions';
import { IUserData } from '@/stores/interfaces/users';
import { useUsersStore } from '@/stores/users';
import { isAbortError, showMessage } from '@/utils';
import getFormData from '@/utils/formData/get-form-data';
import { ModelDocuments } from '@pksep/zod-shared';
import { computed, onMounted, reactive } from 'vue';
import { useRoute } from 'vue-router';
import { v4 } from 'uuid';
import useUsers from '@/api/users';
import useDocuments from '@/api/documents';
import { ACCOUNT_PROFILE_UPDATE_PERMISSION } from '@/utils/permissions/permission-policies';
import { isClientError } from '@pksep/reqi';
import { useTour } from '@/extensions/use-tour';
import { profileTour } from '@/views/Profile/profile.tour';

defineOptions({
  name: 'ProfilePage'
});

const route = useRoute();
const userStore = useUsersStore();
const { fetchGetUserById } = useUsers();
const authStore = useAuthStore();
const permissionsStore = usePermissionsStore();
const { pushDocuments } = useDocuments();
const { startThisTour } = useTour('profile-tour', profileTour);

const hasAccess = computed(() =>
  permissionsStore.canRequirement(ACCOUNT_PROFILE_UPDATE_PERMISSION)
);

const state = reactive<{
  userData: IUserData | null;
  id: number | undefined;
  loader: boolean;
  isFetchError: boolean;
}>({
  userData: null,
  id: Number(route.params.id),
  loader: false,
  isFetchError: false
});

const unmountsSaveUser = async (
  form: IUserForm,
  files?: IUsersBlockFiles
): Promise<void> => {
  // Программный обработчик не должен обходить disabled-состояние кнопки.
  if (!hasAccess.value) return;
  // Сохранение возможно только после успешной загрузки профиля.
  if (!state.userData) return;

  state.loader = true;

  try {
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

    if (files?.avatar) {
      const imageData = new FormData();
      imageData.append('document', files.avatar);
      imageData.append(
        'docs',
        JSON.stringify([
          {
            type: '',
            version: 1,
            description: '',
            name: v4() + '_' + files.avatar.name,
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
    }

    if (files?.filebase) {
      formData.append('documentIds', JSON.stringify(files.filebase));
    }

    if (form.newPassword) {
      formData.append('newPassword', form.newPassword);
    }

    formData.append('id', String(state.id));

    const res = await userStore.updateUser(formData);

    if (res) {
      const newUser = await fetchGetUserById({
        id: res.id,
        attributes: [
          'tabel',
          'login',
          'initial',
          'id',
          'image',
          'remote_work',
          'dateWork',
          'dateUnWork',
          'birthday',
          'haracteristic',
          'primetch',
          'requisites',
          'banReason',
          'last_online',
          'rolesId',
          'subdivision',
          'createdAt',
          'updatedAt'
        ],
        includes: ['role', 'documents']
      });

      state.userData = JSON.parse(JSON.stringify(newUser));
      if (newUser.id === authStore.getAuth?.id) {
        authStore.updateAuth({ auth: newUser });
      }

      showMessage('', 'Пользователь успешно обновлен', 's');
    }
  } finally {
    // Любой результат запроса, включая 403, завершает загрузку страницы.
    state.loader = false;
  }
};
const saveFiles = async (formData: FormData): Promise<ModelDocuments[]> => {
  const res = await pushDocuments(formData);
  return res;
};

const getUserData = async (id: number): Promise<IUserData> => {
  const res = await fetchGetUserById({
    id,
    attributes: [
      'tabel',
      'login',
      'initial',
      'id',
      'image',
      'remote_work',
      'dateWork',
      'dateUnWork',
      'birthday',
      'haracteristic',
      'primetch',
      'requisites',
      'banReason',
      'last_online',
      'rolesId',
      'subdivision',
      'createdAt',
      'updatedAt'
    ],
    includes: ['role', 'documents']
  });
  const user: IUserData = JSON.parse(JSON.stringify(res));
  user.documents = user.documents.filter(docs => !docs.ban);
  return user;
};

/** Загружает данные профиля для первичного открытия и повторного запроса. */
const loadProfileData = async (): Promise<void> => {
  // Скрываем предыдущую ошибку перед повторной загрузкой профиля.
  state.isFetchError = false;
  // Показываем loader карточки пользователя на время основного запроса.
  state.loader = true;

  const id = state.id;

  try {
    if (id) {
      // Загружаем расширенные данные текущего профиля напрямую через API.
      state.userData = await getUserData(id);
    }
  } catch (error) {
    // Отменённый запрос не отображаем как ошибку профиля.
    if (isAbortError(error)) return;

    // Передаём ошибку в UsersBlock для замены контента экраном ошибки.
    state.isFetchError = true;

    if (isClientError(error)) {
      // Показываем сообщение только для клиентской ошибки.
      showMessage('', error.message, 'e');
      return;
    }

    // Неизвестную ошибку передаём глобальному обработчику приложения.
    throw error;
  } finally {
    // Завершаем loader независимо от результата запроса.
    state.loader = false;
  }
};

onMounted(async () => {
  // Используем общий обработчик, чтобы кнопка refresh повторяла тот же запрос.
  await loadProfileData();
});
</script>

<style scoped>
.profile-page__sections {
  display: flex;
  flex-direction: column;
  gap: 24px;
  width: 100%;
  max-width: 1400px;
  min-width: 0;
}

.profile-page__user-block {
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
}

/* Таблица прокручивается внутри карточки, не расширяя страницу профиля. */
.profile-page__user-block :deep(.users-work-table) {
  box-sizing: border-box;
  width: 100%;
  max-width: 100%;
  min-width: 0;
}
</style>
