<template>
  <section class="task-modal__section task-modal__description">
    <TiptapEditor
      :placeholder="placeholder"
      media-slider
      mentions-enabled
      :data-testid="dataTestid"
      :editable="editable"
      :emit-model-sync="false"
      :mention-participants="mentionParticipants"
      :model-value="editorContent"
      :upload-fn="uploadContentFile"
      @update:model-value="updateDescription"
      @uploading-change="emit('uploading-change', $event)"
    />
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import TiptapEditor from '@/components/TiptapEditor/TiptapEditor.vue';
import type { IEditorMentionParticipant } from '@/components/TiptapEditor/interface/editor-mentions';
import { useCommentEntityStore } from '@/stores/comment-entity';
import { useBoardNotifications } from '@/views/TaskBoard/composables/useBoardNotifications';
import type { CrmDescriptionProps } from './interface/crm-host';

const props = withDefaults(defineProps<CrmDescriptionProps>(), {
  placeholder: 'Описание сделки',
  dataTestid: 'CrmRecordEditor-Description'
});

const emit = defineEmits<{
  'update:modelValue': [value: string];
  'uploading-change': [uploading: boolean];
}>();

const files = useCommentEntityStore();
const { showError } = useBoardNotifications();

// Старые текстовые описания сохраняют переносы строк и буквальные HTML-символы.
// Просмотр не изменяет исходное значение: редактор сообщает только о вводе.
const editorContent = computed((): string => {
  if (
    /<(?:p|div|h[1-6]|ul|ol|li|table|blockquote|pre|img|span)\b/i.test(
      props.modelValue
    )
  ) {
    return props.modelValue;
  }

  return props.modelValue
    .split(/\r?\n/)
    .map((line): string => {
      const paragraph = document.createElement('p');
      paragraph.textContent = line;

      return paragraph.outerHTML;
    })
    .join('');
});

const mentionParticipants = computed((): IEditorMentionParticipant[] =>
  props.users.map(user => ({
    id: user.value,
    label: user.label,
    subtitle: '',
    avatarUrl: '',
    searchText: user.label
  }))
);

/** Обновляет черновик CRM; запись выполняет общий редактор сделки или обращения. */
function updateDescription(value: string): void {
  if (props.editable) emit('update:modelValue', value);
}

/** Использует штатную загрузку ERP, уже подключённую к комментариям сделки. */
async function uploadContentFile(file: File): Promise<string> {
  try {
    if (!props.editable || !props.canUpload) {
      throw new Error('Недостаточно прав для прикрепления файла');
    }

    const [uploaded] = await files.uploadCommentDocuments([file]);
    if (!uploaded?.path) throw new Error('Не удалось загрузить файл описания');

    return uploaded.path;
  } catch (error) {
    showError(`Не удалось загрузить файл «${file.name}»`);
    throw error;
  }
}
</script>
