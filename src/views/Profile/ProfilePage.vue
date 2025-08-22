<template>
  <BasePage class="profile-page" data-testid="ProfilePage">
    <template #title>{{ $t('views.profile') }}</template>

    <template #default>
      <UsersBlock
        class="profile-page__user-block"
        type="edit"
        :user="state.userData"
        data-testid="ProfilePage-UserBlock"
        @unmount-save="unmountsSaveUser"
      />

      <Loader data-testid="ProfilePage-Component-Loader" v-if="state.loader" />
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
import { useAuthStore } from '@/stores/auth';
import { useFilesStore } from '@/stores/documents';
import { IUserData } from '@/stores/interfaces/users';
import { useUsersStore } from '@/stores/users';
import { showMessage } from '@/utils';
import getFormData from '@/utils/formData/get-form-data';
import { ModelDocuments } from '@sep-erp-server/zod-shared';
import { computed, onMounted, reactive } from 'vue';
import { useRoute } from 'vue-router';

defineOptions({
  name: 'ProfilePage'
});

const route = useRoute();
const userStore = useUsersStore();
const authStore = useAuthStore();
const filesStore = useFilesStore();

const hasAccess = computed(() =>
  authStore.hasRoleAccess('settings', 'changeEverything', 'employees', true)
);

const state = reactive<{
  userData: IUserData | null;
  id: number | undefined;
  loader: boolean;
}>({
  userData: null,
  id: Number(route.params.id),
  loader: false
});

const unmountsSaveUser = async (
  form: IUserForm,
  files?: IUsersBlockFiles
): Promise<void> => {
  if (state.userData) {
    state.loader = true;
    let formData: FormData;
    if (hasAccess.value) {
      formData = getFormData({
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
    } else {
      formData = getFormData({
        birthday: state.userData.birthday,
        dateWork: state.userData.dateWork,
        haracteristic: state.userData.haracteristic,
        initial: state.userData.initial,
        login: state.userData.login,
        primetch: state.userData.primetch,
        remoteWork: JSON.stringify(state.userData.remote_work),
        roles: String(state.userData.rolesId),
        tabel: state.userData.tabel,
        dateUnWork: state.userData.dateUnWork,
        requisites: JSON.stringify(state.userData.requisites)
      });
    }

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
    }

    if (files.filebase) {
      formData.append('documentIds', JSON.stringify(files.filebase));
    }

    if (form.newPassword) {
      formData.append('newPassword', form.newPassword);
    }

    formData.append('id', String(state.id));

    const res = await userStore.updateUser(formData);

    if (res) {
      const newUser = await userStore.getUserById(res.id);

      state.userData = newUser;
      showMessage('', 'Пользователь успешно обновлен', 's');
    } else {
      showMessage('', 'Ошибка обновления пользователя', 'e');
    }

    if (files.deleteFiles) await deleteFiles(files.deleteFiles);

    state.loader = false;
  }
};
const saveFiles = async (formData: FormData): Promise<ModelDocuments[]> => {
  const res = await filesStore.pushDocuments(formData);
  return res;
};

const deleteFiles = async (files: ModelDocuments[]): Promise<void> => {
  const requests = [];
  files.forEach(file => {
    requests.push(userStore.removeFileToUser(state.id, file.id));
  });
  await Promise.all(requests);
};

const getUserData = async (id: number): Promise<IUserData> => {
  const res = await userStore.getUserById(id);
  res.documents = res.documents.filter(docs => !docs.ban);
  return res;
};

onMounted(async () => {
  state.loader = true;

  const id = state.id;
  if (id) {
    state.userData = await getUserData(id);
  }

  state.loader = false;
});
</script>

<style scoped>
.profile-page__user-block {
  max-width: 64.4%;
}
</style>
