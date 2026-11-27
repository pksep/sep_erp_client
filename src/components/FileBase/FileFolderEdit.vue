<template>
  <YModal
    aria-label="Редактирование папки"
    position="center"
    width="370px"
    open
    :disable-close-on-outside-click="isSaving"
    @cancel.prevent="close"
    @close="close"
  >
    <form class="file-folder-edit" :aria-busy="isSaving" @submit.prevent="save">
      <div class="file-folder-edit__heading">
        <strong>Редактирование</strong>
        <button
          aria-label="Закрыть"
          class="file-folder-edit__close"
          type="button"
          :disabled="isSaving"
          @click="close"
        >
          <YIcon :height="16" :name="IconNameEnum.exitSmall" :width="16" />
        </button>
      </div>
      <YInput
        v-model="name"
        aria-label="Название папки"
        data-testid="FileFolderEdit-Name"
        input-message="Название:"
        required
        :disabled="isSaving"
        :maxlength="255"
      />
      <fieldset
        v-if="!inheritsAccess"
        class="file-folder-edit__access"
        :disabled="isSaving || !usersLoaded"
        :inert="isSaving || !usersLoaded || undefined"
      >
        <BoardUserFilter
          v-model="members"
          data-testid="FileFolderEdit-Members"
          default-option="Не выбран"
          options-align="start"
          title="Доступ к папке:"
          fixed-options
          :options="users"
        />
      </fieldset>
      <span v-if="!usersLoaded && !errorMessage" role="status"
        >Загрузка пользователей…</span
      >
      <span v-if="errorMessage" class="file-folder-edit__error" role="alert">{{
        errorMessage
      }}</span>
      <YButton
        v-if="!usersLoaded && errorMessage"
        size="small"
        @click.prevent="loadUsers"
        >Повторить загрузку</YButton
      >
      <div class="file-folder-edit__buttons">
        <YButton
          size="small"
          type="outline"
          :disabled="isSaving"
          @click.prevent="close"
          >Отмена</YButton
        >
        <YButton
          v-permission-disabled="{
            resource: 'files.library',
            action: 'update'
          }"
          data-testid="FileFolderEdit-Save"
          size="small"
          :disabled="isSaving || !usersLoaded || !name.trim()"
          @click.prevent="save"
          >{{ isSaving ? 'Сохранение…' : 'Сохранить' }}</YButton
        >
      </div>
    </form>
  </YModal>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { isClientError } from '@pksep/reqi';
import { IconNameEnum } from '@pksep/yui';
import useDocuments from '@/api/documents';
import useUsers from '@/api/users';
import BoardUserFilter from '@/views/TaskBoard/BoardUserFilter.vue';
import { showMessage } from '@/utils';
import type { IBoardUserOption } from '@/stores/interface/task-board-projects';
import type {
  IFileFolderProps,
  IFileFolderEditEmit
} from './interfaces/file-folder';

const props = defineProps<IFileFolderProps>();
const emit = defineEmits<IFileFolderEditEmit>();
const { updateFolder } = useDocuments();
const { fetchGetAllUsers } = useUsers();
const name = ref(props.folder.name);
const inheritsAccess = props.folder.parent_id !== null;
const members = ref(
  inheritsAccess ? [] : props.folder.access_user_ids.map(String)
);
const users = ref<IBoardUserOption[]>([]);
const usersLoaded = ref(inheritsAccess);
const isSaving = ref(false);
const errorMessage = ref('');

/** Загружает существующий справочник пользователей с ERP id для доступа. */
const loadUsers = async (): Promise<void> => {
  errorMessage.value = '';

  try {
    const result = await fetchGetAllUsers({
      light: true,
      includeRole: false,
      checkedCache: false
    });
    users.value = result
      .filter(user => user.id !== props.folder.owner_id)
      .map(user => ({
        key: String(user.id),
        value: user.initial || user.login || String(user.id),
        hint: user.login || '',
        fullName: user.initial || '',
        serviceNumber: user.tabel || '',
        image: user.image || null
      }));
    // Сохраняем выбранные id, даже если справочник уже не возвращает пользователя.
    for (const id of members.value) {
      if (!users.value.some(user => user.key === id)) {
        users.value.push({
          key: id,
          value: `Пользователь №${id}`,
          hint: '',
          fullName: '',
          serviceNumber: '',
          image: null
        });
      }
    }
    usersLoaded.value = true;
  } catch (error) {
    errorMessage.value = isClientError(error)
      ? error.message
      : 'Не удалось загрузить пользователей';
  }
};

/** Не закрывает форму во время сохранения. */
const close = (): void => {
  if (!isSaving.value) emit('close');
};

/** Сохраняет название и доступ вместе, оставляя введённые данные при ошибке. */
const save = async (): Promise<void> => {
  if (isSaving.value || !usersLoaded.value || !name.value.trim()) return;

  isSaving.value = true;
  errorMessage.value = '';

  try {
    const folder = await updateFolder(props.folder.id, {
      name: name.value.trim(),
      access_user_ids: members.value.map(Number)
    });
    showMessage('', 'Папка сохранена', 's');
    emit('saved', folder);
    emit('close');
  } catch (error) {
    errorMessage.value = isClientError(error)
      ? error.message
      : 'Не удалось сохранить папку';
  } finally {
    isSaving.value = false;
  }
};

onMounted((): void => {
  // Доступ вложенной папки изменяется через корневую папку.
  if (!inheritsAccess) void loadUsers();
});
</script>

<style scoped>
.file-folder-edit {
  display: grid;
  gap: 15px;
  padding: 20px;
}
.file-folder-edit__access {
  min-width: 0;
  border: 0;
  margin: 0;
  padding: 0;
}
.file-folder-edit__buttons {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.file-folder-edit__heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.file-folder-edit__close {
  display: flex;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--text-primary);
  cursor: pointer;
}
.file-folder-edit__error {
  color: var(--status-error);
}
</style>
