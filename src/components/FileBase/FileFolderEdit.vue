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
    <form
      class="file-folder-edit"
      data-tour-id="FileFolderEdit-Main"
      :aria-busy="isSaving"
      @submit.prevent="save"
    >
      <header class="file-folder-edit__heading">
        <BaseTitle
          data-testid="FileFolderEdit-Title"
          @unmount-support="startThisTour"
        >
          Редактирование
        </BaseTitle>
        <button
          aria-label="Закрыть"
          class="file-folder-edit__close"
          data-testid="FileFolderEdit-Close"
          type="button"
          :disabled="isSaving"
          @click="close"
        >
          <YIcon
            viewBox="5 5 14 14"
            :height="16"
            :name="IconNameEnum.crossSmall"
            :width="16"
          />
        </button>
      </header>
      <div class="file-folder-edit__field" data-tour-id="FileFolderEdit-Name">
        <label class="file-folder-edit__label" for="FileFolderEdit-Name">
          Название:
        </label>
        <YInput
          v-model="name"
          aria-label="Название папки"
          class="secondary"
          data-testid="FileFolderEdit-Name"
          input-id="FileFolderEdit-Name"
          required
          :disabled="isSaving"
          :maxlength="255"
        />
      </div>
      <fieldset
        v-if="!inheritsAccess"
        class="file-folder-edit__access"
        data-tour-id="FileFolderEdit-Access"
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
      <span v-if="errorMessage" class="file-folder-edit__error" role="alert">{{
        errorMessage
      }}</span>
      <YButton
        v-if="!usersLoaded && errorMessage"
        data-tour-id="FileFolderEdit-Retry"
        size="small"
        @click.prevent="loadUsers"
        >Повторить загрузку</YButton
      >
      <div class="file-folder-edit__buttons">
        <YButton
          v-permission-disabled="{
            resource: 'files.library',
            action: 'update'
          }"
          class="file-folder-edit__save"
          data-testid="FileFolderEdit-Save"
          data-tour-id="FileFolderEdit-Save"
          size="little"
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
import { useTour } from '@/extensions/use-tour';
import BaseTitle from '@/UI/Labels/BaseTitle.vue';
import BoardUserFilter from '@/views/TaskBoard/BoardUserFilter.vue';
import { showMessage } from '@/utils';
import type { IBoardUserOption } from '@/stores/interface/task-board-projects';
import { fileFolderEditTour } from './file-folder-edit.tour';
import type {
  IFileFolderProps,
  IFileFolderEditEmit
} from './interfaces/file-folder';

const props = defineProps<IFileFolderProps>();
const emit = defineEmits<IFileFolderEditEmit>();
const { startThisTour } = useTour('file-folder-edit', fileFolderEditTour);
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

.file-folder-edit__field {
  display: grid;
  gap: 4px;
  min-width: 0;
}

.file-folder-edit__label {
  color: var(--text-secondary);
  font-size: 14px;
  font-weight: 600;
  line-height: 20px;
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
}

/* Сохраняем компактный размер little вопреки общему минимуму кнопок клиента. */
.file-folder-edit__save.button-yui-kit {
  min-height: 30px;
}

.file-folder-edit__heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  /* Сокращаем только отступ под разделителем с 15 до 10 px. */
  margin-bottom: -5px;
  margin-inline: -20px;
  padding: 0 20px 10px;
  border-bottom: 1px solid var(--border-table);
}

.file-folder-edit__close {
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 24px;
  width: 24px;
  height: 24px;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--text-primary);
  cursor: pointer;
}

.file-folder-edit__close:disabled {
  color: var(--text-input-disabled);
  cursor: default;
}

.file-folder-edit__error {
  color: var(--status-error);
}
</style>
