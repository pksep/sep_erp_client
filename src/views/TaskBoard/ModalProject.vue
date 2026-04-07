<template>
  <ModalRight
    class="project-modal short-information__modal"
    :data-testid="props.dataTestid"
    :open="props.open"
    @unmount-close="handleCancel"
  >
    <template #default>
      <section
        class="short-information"
        :data-testid="`${props.dataTestid}-Section`"
      >
        <h3 class="short-information__headings">
          {{ isEditMode ? 'Редактирование проекта' : 'Создание проекта' }}
        </h3>

        <!-- Администратор -->
        <div class="short-information__information">
          <span class="short-information__information-title"
            >Администратор:</span
          >
          <span class="short-information__information-text">
            {{ adminName }}
          </span>
        </div>

        <!-- Дата создания -->
        <div class="short-information__information">
          <span class="short-information__information-title"
            >Дата создания:</span
          >
          <span class="short-information__information-text">
            {{ createdDate }}
          </span>
        </div>

        <!-- Наименование -->
        <div class="short-information__category">
          <h4 class="short-information__category-title">Наименование:</h4>
          <YInput
            v-model="state.form.name"
            class="minor"
            hide-clear-button
            :data-testid="`${props.dataTestid}-NameInput`"
            :placeholder="isEditMode ? '' : 'Введите наименование'"
          />
        </div>

        <!-- Участники -->
        <div class="short-information__category">
          <YBaseFilter
            v-model="state.form.membersIds"
            class="project-modal__filter"
            default-option="Не выбран"
            title="Участники:"
            is-posible-to-clear
            is-search
            :data-testid="`${props.dataTestid}-MembersFilter`"
            :options="usersOptions"
          />
        </div>

        <!-- Описание проекта -->
        <div class="short-information__category">
          <h4 class="short-information__category-title">Описание проекта</h4>
          <YTextarea
            v-model="state.form.description"
            maxlength="500"
            :data-testid="`${props.dataTestid}-DescriptionTextarea`"
            :placeholder="isEditMode ? '' : 'Введите описание'"
          />
        </div>
      </section>
    </template>

    <template #bottom>
      <div class="project-modal__buttons">
        <div class="project-modal__buttons-left">
          <YButton
            type="outline"
            :data-testid="`${props.dataTestid}-CancelBtn`"
            @click="handleCancel"
          >
            Отменить
          </YButton>

          <YButton
            :data-testid="`${props.dataTestid}-SaveBtn`"
            @click="handleSave"
          >
            {{ isEditMode ? 'Сохранить' : 'Создать' }}
          </YButton>
        </div>

        <YButton
          v-if="isEditMode"
          class="project-modal__buttons-archive"
          type="outline"
          :data-testid="`${props.dataTestid}-ArchiveBtn`"
          @click="state.isConfirmOpen = true"
        >
          В Архив
        </YButton>
      </div>

      <ModalConfirm
        data-testid="ProjectModal-ConfirmArchive"
        :open="state.isConfirmOpen"
        @unmount-close="state.isConfirmOpen = false"
        @unmount-confirm="handleArchive"
      >
        <template #title>Архив</template>
        Вы уверены, что хотите перенести проект «{{ state.form.name }}» в архив?
      </ModalConfirm>
    </template>
  </ModalRight>
</template>

<script setup lang="ts">
import { computed, reactive, watch } from 'vue';
import ModalRight from '@/UI/ModalRight.vue';
import ModalConfirm from '@/UI/ModalConfirm.vue';

export interface IProjectModalProps {
  open: boolean;
  dataTestid?: string;
  project?: {
    id: number;
    title: string;
    description: string;
    membersIds: string[];
    createdAt: string;
  } | null;
}

const props = withDefaults(defineProps<IProjectModalProps>(), {
  dataTestid: 'ProjectModal',
  project: null
});

const emit = defineEmits<{
  (e: 'unmount-close'): void;
  (
    e: 'unmount-save',
    form: { name: string; description: string; membersIds: string[] }
  ): void;
  (e: 'unmount-delete', id: number): void;
}>();

const isEditMode = computed(() => !!props.project);

const adminName = 'Перов Д.А. (Вы)';

const createdDate = computed(() => {
  if (props.project?.createdAt) {
    const d = new Date(props.project.createdAt);
    return d.toLocaleDateString('ru-RU');
  }
  return new Date().toLocaleDateString('ru-RU');
});

const usersOptions = computed(() => [
  { hint: 'Перов Д.А.', key: '1', value: 'Перов Д.А. (Вы)' },
  { hint: 'Иванов И.И.', key: '2', value: 'Иванов И.И.' },
  { hint: 'Петров П.А.', key: '3', value: 'Петров П.А.' },
  { hint: 'Сидоров С.С.', key: '4', value: 'Сидоров С.С.' }
]);

const state = reactive({
  isConfirmOpen: false,
  form: {
    name: '',
    description: '',
    membersIds: ['1'] as string[]
  }
});

watch(
  () => props.open,
  () => {
    if (props.open) {
      if (props.project) {
        state.form.name = props.project.title;
        state.form.description = props.project.description;
        state.form.membersIds = [...props.project.membersIds];
      } else {
        state.form.name = '';
        state.form.description = '';
        state.form.membersIds = ['1'];
      }
    }
  }
);

const handleCancel = (): void => {
  emit('unmount-close');
};

const handleSave = (): void => {
  emit('unmount-save', { ...state.form });
};

const handleArchive = (): void => {
  state.isConfirmOpen = false;
  if (props.project) {
    emit('unmount-delete', props.project.id);
  }
};
</script>

<style scoped>
@import url('@/assets/style/short-information.css');

.project-modal__filter {
  --options-max-height: 280px;
}

.project-modal__buttons {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
}

.project-modal__buttons-left {
  display: flex;
  gap: 20px;
}

.project-modal :deep(.modal-right__main_with-bottom) {
  padding-bottom: 0;
}

.project-modal :deep(.modal-right__content_with-bottom) {
  gap: 15px;
}

:deep(fieldset.input-yui-kit input.input-yui-kit__input) {
  font-size: 14px;
  line-height: 21px;
}

/* Textarea — стиль как readonly в ModalCbed, но редактируемый */
:deep(fieldset.input-yui-kit textarea.input-yui-kit__input) {
  border: 0;
  border-radius: 5px;
  background: var(--background-light-color);
  font-size: 14px;
  line-height: 21px;
  padding: 10px 15px;
}

:deep(fieldset.input-yui-kit)::before {
  border: none;
}

:deep(fieldset.input-yui-kit:hover)::before {
  border: none;
}

:deep(fieldset.input-yui-kit.pressed)::before {
  border: 1px solid var(--primary-color);
  border-radius: 5px;
}
</style>
