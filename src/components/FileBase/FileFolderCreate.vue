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
      :aria-busy="isSaving"
      @submit.prevent="save"
    >
      <strong>Создать папку</strong>
      <YInput
        v-model="name"
        aria-label="Наименование папки"
        autocomplete="off"
        input-message="Наименование папки"
        placeholder="Введите наименование"
        required
        :data-testid="`${props.dataTestid}-Name`"
        :disabled="isSaving"
        :maxlength="255"
      />
      <span
        v-if="errorMessage"
        class="file-folder-create__error"
        role="alert"
        :data-testid="`${props.dataTestid}-Error`"
      >
        {{ errorMessage }}
      </span>
      <div class="file-folder-create__buttons">
        <YButton
          size="small"
          type="outline"
          :data-testid="`${props.dataTestid}-Cancel`"
          :disabled="isSaving"
          @click.prevent="close"
        >
          Отмена
        </YButton>
        <YButton
          v-permission-disabled="{
            resource: 'files.library',
            action: 'create'
          }"
          size="small"
          :data-testid="`${props.dataTestid}-Save`"
          :disabled="isSaving || !name.trim()"
          @click.prevent="save"
        >
          {{ isSaving ? 'Создание…' : 'Создать' }}
        </YButton>
      </div>
    </form>
  </YModal>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { isClientError } from '@pksep/reqi';
import useDocuments from '@/api/documents';
import { showMessage } from '@/utils';
import type {
  IFileAddActionsProps,
  IFileFolderCreateEmit
} from './interfaces/file-add-actions';

const props = withDefaults(defineProps<IFileAddActionsProps>(), {
  dataTestid: 'FileFolderCreate'
});
const emit = defineEmits<IFileFolderCreateEmit>();
const { createFolder } = useDocuments();
const name = ref('');
const isSaving = ref(false);
const errorMessage = ref('');

/** Не закрывает форму, пока сервер сохраняет папку. */
const close = (): void => {
  if (isSaving.value) return;

  emit('close');
};

/** Создаёт корневую папку через API документов и сохраняет ввод при ошибке. */
const save = async (): Promise<void> => {
  const normalizedName = name.value.trim();

  // Проверка нужна и для Enter, который не проходит через disabled кнопки.
  if (!normalizedName || isSaving.value) return;

  isSaving.value = true;
  errorMessage.value = '';

  try {
    await createFolder(normalizedName);
    showMessage('', 'Папка создана', 's');
    emit('created');
    emit('close');
  } catch (error) {
    // Не теряем название папки при отказе сервера или сетевом сбое.
    errorMessage.value = isClientError(error)
      ? error.message
      : 'Не удалось создать папку. Попробуйте ещё раз.';
  } finally {
    isSaving.value = false;
  }
};
</script>

<style scoped>
.file-folder-create__form {
  display: grid;
  gap: 20px;
  padding: 20px;
}

.file-folder-create__buttons {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.file-folder-create__error {
  color: var(--status-error);
}
</style>
