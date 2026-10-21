<template>
  <ModalRight
    class="knowledge-base-access-modal short-information__modal"
    :open="props.open"
    data-testid="KnowledgeBaseAccess-Modal"
    @unmount-close="close"
  >
    <section class="knowledge-base-access short-information">
      <h3 class="short-information__headings">
        {{
          state.kind === 'section'
            ? 'Редактирование раздела'
            : 'Редактирование документа'
        }}
      </h3>
      <p v-if="state.loading" role="status">Загрузка настроек...</p>
      <p v-if="state.error" role="alert">{{ state.error }}</p>
      <template v-if="state.loaded">
        <div class="short-information__information">
          <span class="short-information__information-title"
            >Дата создания:</span
          >
          <span class="short-information__information-text">{{
            createdDate
          }}</span>
        </div>
        <div class="short-information__category">
          <h4 class="short-information__category-title">Наименование:</h4>
          <YInput
            v-model="state.title"
            class="minor knowledge-base-access__name"
            hide-clear-button
            :disabled="state.saving"
            data-testid="KnowledgeBaseAccess-Name"
          />
        </div>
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
          class="knowledge-base-access__fields short-information__category"
        >
          <legend class="short-information__category-title">Участники:</legend>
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
    </section>
    <template #bottom>
      <div class="knowledge-base-access__actions">
        <div class="knowledge-base-access__actions-left">
          <YButton type="outline" :disabled="state.saving" @click="close"
            >Отменить</YButton
          >
          <YButton
            :disabled="!canSave"
            data-testid="KnowledgeBaseAccess-Save"
            @click="save"
            >Сохранить</YButton
          >
        </div>
        <YButton
          type="outline"
          :disabled="!state.loaded || state.saving"
          @click="archive"
          >В Архив</YButton
        >
      </div>
    </template>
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
const emit = defineEmits<{ close: []; saved: []; archive: [] }>();
const state = reactive({
  title: '',
  kind: 'document',
  createdAt: '',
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
const isDisabled = computed<boolean>(
  () => state.loading || state.saving || state.inheritedFromId !== null
);
const canSave = computed<boolean>(
  () =>
    state.loaded &&
    !state.saving &&
    Boolean(state.title.trim()) &&
    (state.inheritedFromId !== null ||
      state.mode === 'all' ||
      state.members.length > 0)
);

const createdDate = computed<string>(() =>
  state.createdAt ? new Date(state.createdAt).toLocaleDateString('ru-RU') : ''
);

/** Передаёт архивацию стандартному подтверждению страницы. */
function archive(): void {
  if (!state.loaded || state.saving) return;

  close();
  emit('archive');
}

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
    state.title = response.data.title;
    state.kind = response.data.kind;
    state.createdAt = response.data.createdAt;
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
      title: state.title.trim(),
      ...(state.inheritedFromId !== null
        ? {}
        : {
            allowedServiceNumbers:
              state.mode === 'all' ? null : [...state.members]
          })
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
@import url('@/assets/style/short-information.css');

.knowledge-base-access p {
  margin: 0;
}

.knowledge-base-access__name.input-yui-kit {
  background-color: var(--table-surface-header);
}

.knowledge-base-access
  :deep(fieldset.input-yui-kit input.input-yui-kit__input) {
  font-size: 14px;
  line-height: 21px;
}

.knowledge-base-access :deep(fieldset.input-yui-kit)::before {
  border: none;
}

.knowledge-base-access :deep(fieldset.input-yui-kit.pressed)::before {
  border: 1px solid var(--text-brand);
  border-radius: 5px;
}

.knowledge-base-access__fields {
  min-width: 0;
  margin: 0;
  padding: 0;
  border: 0;
  justify-items: start;
  --options-max-height: 280px;
}

.knowledge-base-access__fields legend {
  margin-bottom: 15px;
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
  align-items: center;
  justify-content: space-between;
  gap: 20px;
}

.knowledge-base-access__actions-left {
  display: flex;
  gap: 20px;
}
</style>
