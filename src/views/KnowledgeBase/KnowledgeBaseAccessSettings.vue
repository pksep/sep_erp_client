<template>
  <ModalRight
    :open="props.open"
    data-testid="KnowledgeBaseAccess-Modal"
    @unmount-close="close"
  >
    <section class="knowledge-base-access">
      <h3>Настройки доступа</h3>
      <p class="knowledge-base-access__title">{{ props.title }}</p>
      <p v-if="state.loading" role="status">Загрузка настроек...</p>
      <p v-if="state.error" role="alert">{{ state.error }}</p>
      <template v-if="state.loaded">
        <p
          v-if="state.inheritedFromId !== null"
          data-testid="KnowledgeBaseAccess-Inherited"
        >
          Доступ наследуется от родителя. Чтобы выбрать других пользователей,
          перенесите элемент в корень или в папку с доступом для всех.
        </p>
        <fieldset
          :disabled="isDisabled"
          :inert="isDisabled || undefined"
          class="knowledge-base-access__fields"
        >
          <legend>Кому доступен элемент</legend>
          <label
            ><input
              v-model="state.mode"
              type="radio"
              value="all"
              name="knowledge-access"
            />
            Все пользователи</label
          >
          <label
            ><input
              v-model="state.mode"
              type="radio"
              value="selected"
              name="knowledge-access"
            />
            Выбранные пользователи</label
          >
          <BoardUserFilter
            v-if="state.mode === 'selected'"
            v-model="state.members"
            title="Участники:"
            default-option="Не выбраны"
            :options="usersOptions"
            data-testid="KnowledgeBaseAccess-Members"
          />
        </fieldset>
        <p
          v-if="state.mode === 'selected' && !state.members.length"
          class="knowledge-base-access__hint"
        >
          Выберите хотя бы одного пользователя.
        </p>
      </template>
      <div class="knowledge-base-access__actions">
        <YButton type="outline" :disabled="state.saving" @click="close"
          >Закрыть</YButton
        >
        <YButton
          :disabled="!canSave"
          data-testid="KnowledgeBaseAccess-Save"
          @click="save"
          >Сохранить</YButton
        >
      </div>
    </section>
  </ModalRight>
</template>

<script setup lang="ts">
import { computed, reactive, watch } from 'vue';
import ModalRight from '@/UI/ModalRight.vue';
import BoardUserFilter from '@/views/TaskBoard/BoardUserFilter.vue';
import type { IBoardUserOption } from '@/stores/task-board-projects';
import knowledgeBaseApi from '@/utils/api/knowledge-base-api';
import type { KnowledgeBaseAccessSettingsProps } from './interface/knowledge-base-access.interface';

const props = defineProps<KnowledgeBaseAccessSettingsProps>();
const emit = defineEmits<{ close: []; saved: [] }>();
const state = reactive({
  loading: false,
  loaded: false,
  saving: false,
  error: '',
  mode: 'all',
  members: [] as string[],
  inheritedFromId: null as number | null
});
let requestSequence = 0;

// Табельный номер связывает одного сотрудника между независимыми базами сервисов.
const usersOptions = computed<IBoardUserOption[]>(() =>
  props.usersOptions
    .filter(user => Boolean(user.serviceNumber))
    .map(user => ({ ...user, key: user.serviceNumber }))
);
const isDisabled = computed(
  () => state.loading || state.saving || state.inheritedFromId !== null
);
const canSave = computed(
  () =>
    state.loaded &&
    !isDisabled.value &&
    (state.mode === 'all' || state.members.length > 0)
);

/** Закрывает окно без записи неподтверждённого выбора. */
function close(): void {
  if (state.saving) return;
  requestSequence += 1;
  emit('close');
}

/** Перечитывает серверное наследование и тот же справочник, что использует редактор проекта. */
async function load(): Promise<void> {
  const sequence = ++requestSequence;
  if (!props.open || props.documentId === null) return;
  state.loading = true;
  state.loaded = false;
  state.error = '';

  try {
    const [response, users] = await Promise.all([
      knowledgeBaseApi.getDocument(props.documentId),
      props.loadUsers()
    ]);
    if (sequence !== requestSequence) return;
    if (!response.ok || !response.data?.access || !users)
      throw new Error(
        'Не удалось загрузить настройки и пользователей. Закройте окно и повторите попытку.'
      );
    state.members = [...(response.data.access.allowedServiceNumbers ?? [])];
    state.mode =
      response.data.access.allowedServiceNumbers === null ? 'all' : 'selected';
    state.inheritedFromId = response.data.access.inheritedFromId;
    state.loaded = true;
  } catch (error) {
    if (sequence === requestSequence)
      state.error =
        error instanceof Error
          ? error.message
          : 'Не удалось загрузить настройки';
  } finally {
    if (sequence === requestSequence) state.loading = false;
  }
}

/** Сохраняет правило через существующее обновление документа; отказ не закрывает форму. */
async function save(): Promise<void> {
  if (!canSave.value || props.documentId === null) return;
  state.saving = true;
  state.error = '';

  try {
    const response = await knowledgeBaseApi.updateDocument(props.documentId, {
      allowedServiceNumbers: state.mode === 'all' ? null : [...state.members]
    });
    if (!response.ok)
      throw new Error(
        'Не удалось сохранить доступ. Возможно, родитель или его настройки изменились. Закройте окно и откройте его снова.'
      );
    emit('saved');
    emit('close');
  } catch (error) {
    state.error =
      error instanceof Error ? error.message : 'Не удалось сохранить доступ';
  } finally {
    state.saving = false;
  }
}

watch(() => [props.open, props.documentId], load, { immediate: true });
</script>

<style scoped>
.knowledge-base-access {
  display: flex;
  width: 480px;
  max-width: 100%;
  box-sizing: border-box;
  padding: 24px;
  flex-direction: column;
  gap: 20px;
}
.knowledge-base-access h3,
.knowledge-base-access p {
  margin: 0;
}
.knowledge-base-access__title {
  overflow-wrap: anywhere;
}
.knowledge-base-access__fields {
  display: flex;
  min-width: 0;
  margin: 0;
  padding: 0;
  border: 0;
  flex-direction: column;
  gap: 16px;
}
.knowledge-base-access__fields legend {
  margin-bottom: 16px;
}
.knowledge-base-access__fields label {
  display: flex;
  align-items: center;
  gap: 8px;
}
.knowledge-base-access__fields:disabled {
  opacity: 0.6;
}
.knowledge-base-access__hint {
  color: var(--text-secondary);
}
.knowledge-base-access__actions {
  display: flex;
  gap: 12px;
}
</style>
