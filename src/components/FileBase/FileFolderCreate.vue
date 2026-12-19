<template>
  <YModal
    aria-label="Создать папку"
    class="file-folder-create"
    position="center"
    width="400px"
    open
    :data-testid="props.dataTestid"
    :disable-close-on-outside-click="isSaving"
    @cancel.prevent="close"
    @close="close"
  >
    <form
      class="file-folder-create__form"
      data-tour-id="FileFolderCreate-Main"
      :aria-busy="isSaving"
      @submit.prevent="save"
    >
      <header class="file-folder-create__heading">
        <BaseTitle
          :data-testid="`${props.dataTestid}-Title`"
          @unmount-support="startThisTour"
        >
          Создать новую папку
        </BaseTitle>
        <button
          aria-label="Закрыть окно создания папки"
          class="file-folder-create__close"
          type="button"
          :data-testid="`${props.dataTestid}-Close`"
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
      <div
        class="file-folder-create__field"
        data-tour-id="FileFolderCreate-Name"
      >
        <label
          class="file-folder-create__label"
          :for="`${props.dataTestid}-Name`"
        >
          Название:
        </label>
        <YInput
          v-model="name"
          aria-label="Наименование папки"
          autocomplete="off"
          class="secondary"
          placeholder="Введите наименование"
          required
          :data-testid="`${props.dataTestid}-Name`"
          :disabled="isSaving"
          :input-id="`${props.dataTestid}-Name`"
          :maxlength="255"
        />
      </div>
      <fieldset
        v-if="!inheritsAccess"
        class="file-folder-create__access"
        data-tour-id="FileFolderCreate-Access"
        :disabled="isSaving || !usersLoaded"
        :inert="isSaving || !usersLoaded || undefined"
      >
        <BoardUserFilter
          v-model="members"
          default-option="Не выбран"
          options-align="start"
          title="Доступ к папке:"
          fixed-options
          :data-testid="`${props.dataTestid}-Members`"
          :options="users"
          :read-only="isSaving || !usersLoaded"
        />
      </fieldset>
      <span v-if="!usersLoaded && !errorMessage" role="status">
        Загрузка пользователей…
      </span>
      <span
        v-if="errorMessage"
        class="file-folder-create__error"
        role="alert"
        :data-testid="`${props.dataTestid}-Error`"
      >
        {{ errorMessage }}
      </span>
      <YButton
        v-if="!usersLoaded && errorMessage"
        data-tour-id="FileFolderCreate-Retry"
        size="small"
        :data-testid="`${props.dataTestid}-RetryUsers`"
        @click.prevent="loadUsers"
      >
        Повторить загрузку
      </YButton>
      <div class="file-folder-create__buttons">
        <YButton
          v-permission-disabled="{
            resource: 'files.library',
            action: 'create'
          }"
          class="file-folder-create__save"
          data-tour-id="FileFolderCreate-Save"
          size="little"
          :data-testid="`${props.dataTestid}-Save`"
          :disabled="isSaving || !usersLoaded || !name.trim()"
          @click.prevent="save"
        >
          {{ isSaving ? 'Создание…' : 'Создать' }}
        </YButton>
      </div>
    </form>
  </YModal>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { isClientError, isForbiddenError } from '@pksep/reqi';
import { IconNameEnum } from '@pksep/yui';
import useDocuments from '@/api/documents';
import useUsers from '@/api/users';
import { useTour } from '@/extensions/use-tour';
import { useAuthStore } from '@/stores/auth';
import BaseTitle from '@/UI/Labels/BaseTitle.vue';
import BoardUserFilter from '@/views/TaskBoard/BoardUserFilter.vue';
import { showMessage } from '@/utils';
import type { IBoardUserOption } from '@/stores/interface/task-board-projects';
import type { IFileFolder } from './interfaces/file-folder';
import { fileFolderCreateTour } from './file-folder-create.tour';
import type {
  IFileFolderCreateProps,
  IFileFolderCreateEmit
} from './interfaces/file-add-actions';

const props = withDefaults(defineProps<IFileFolderCreateProps>(), {
  dataTestid: 'FileFolderCreate'
});
const emit = defineEmits<IFileFolderCreateEmit>();
const { startThisTour } = useTour('file-folder-create', fileFolderCreateTour);
const { createFolder } = useDocuments();
// Переход по папкам во время ввода не меняет выбранное место создания.
const parentId = props.parentId;
const inheritsAccess = parentId !== undefined;
const { fetchGetAllUsers } = useUsers();
const authStore = useAuthStore();
const name = ref('');
const members = ref<string[]>([]);
const users = ref<IBoardUserOption[]>([]);
const usersLoaded = ref(inheritsAccess);
const isSaving = ref(false);
const errorMessage = ref('');
let nextTemporaryId = 0;

/** Загружает тот же справочник пользователей, что и редактирование доступа. */
const loadUsers = async (): Promise<void> => {
  errorMessage.value = '';

  try {
    const result = await fetchGetAllUsers({
      light: true,
      includeRole: false,
      checkedCache: false
    });
    // Создатель имеет доступ по владению и не добавляется в список получателей.
    users.value = result
      .filter(user => user.id !== authStore.getAuth?.id)
      .map(user => ({
        key: String(user.id),
        value: user.initial || user.login || String(user.id),
        hint: user.login || '',
        fullName: user.initial || '',
        serviceNumber: user.tabel || '',
        image: user.image || null
      }));
    usersLoaded.value = true;
  } catch (error) {
    errorMessage.value = isClientError(error)
      ? error.message
      : 'Не удалось загрузить пользователей';
  }
};

/** Не закрывает форму, пока сервер сохраняет папку. */
const close = (): void => {
  if (isSaving.value) return;

  emit('close');
};

/** Создаёт папку на уровне, выбранном при открытии формы, сохраняя ввод при ошибке. */
const save = async (): Promise<void> => {
  const normalizedName = name.value.trim();

  // Проверка нужна и для Enter, который не проходит через disabled кнопки.
  if (!normalizedName || isSaving.value || !usersLoaded.value) return;

  isSaving.value = true;
  errorMessage.value = '';
  const userIds = members.value.map(Number);
  const temporary: IFileFolder = {
    id: --nextTemporaryId,
    name: normalizedName,
    parent_id: parentId ?? null,
    owner_id: authStore.getAuth?.id ?? null,
    ban: false,
    files_count: 0,
    access_user_ids: inheritsAccess ? [] : userIds,
    can_edit: false
  };
  emit('creating', temporary);

  try {
    const folder =
      parentId === undefined
        ? await createFolder(normalizedName, userIds)
        : await createFolder(normalizedName, userIds, parentId);
    showMessage('', 'Папка создана', 's');
    emit('created', folder, temporary.id);
    emit('close');
  } catch (error) {
    emit('failed', temporary.id);
    // Не теряем название и выбранный доступ при отказе сервера или сетевом сбое.
    errorMessage.value = isClientError(error)
      ? error.message
      : 'Не удалось создать папку. Попробуйте ещё раз.';
    // Отказ в доступе уже показывает общий обработчик 403.
    if (!isForbiddenError(error)) showMessage('', errorMessage.value, 'e');
  } finally {
    isSaving.value = false;
  }
};

onMounted((): void => {
  // У вложенной папки нет отдельного списка пользователей.
  if (!inheritsAccess) void loadUsers();
});
</script>

<style scoped>
.file-folder-create__form {
  display: grid;
  gap: 20px;
  padding: 20px;
}

.file-folder-create__heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  /* Сокращаем только отступ под разделителем с 20 до 10 px. */
  margin-bottom: -10px;
  margin-inline: -20px;
  padding: 0 20px 10px;
  border-bottom: 1px solid var(--border-table);
}

.file-folder-create__close {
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

.file-folder-create__close:disabled {
  color: var(--text-input-disabled);
  cursor: default;
}

.file-folder-create__field {
  display: grid;
  gap: 4px;
  min-width: 0;
}

.file-folder-create__label {
  color: var(--text-secondary);
  font-size: 14px;
  font-weight: 600;
  line-height: 20px;
}

.file-folder-create__buttons {
  display: flex;
  justify-content: flex-end;
}

/* Сохраняем компактный размер little вопреки общему минимуму кнопок клиента. */
.file-folder-create__save.button-yui-kit {
  min-height: 30px;
}

.file-folder-create__access {
  min-width: 0;
  border: 0;
  margin: 0;
  padding: 0;
}

.file-folder-create__error {
  color: var(--status-error);
}
</style>
