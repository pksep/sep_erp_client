<template>
  <ModalRight
    class="tag-modal short-information__modal"
    :data-testid="props.dataTestid"
    :data-tour-id="props.open ? 'ModalTag-Main' : undefined"
    :open="props.open"
    @unmount-close="handleCancel"
    @unmount-support="startThisTour"
  >
    <template #title>
      {{ isEditMode ? 'Редактирование тега' : 'Создание тега' }}
    </template>

    <template #default>
      <section
        class="short-information"
        :data-testid="`${props.dataTestid}-Section`"
      >
        <!-- Название -->
        <div class="short-information__category" data-tour-id="ModalTag-Name">
          <h4 class="short-information__category-title">Название</h4>
          <YInput
            v-model="state.form.label"
            class="minor"
            hide-clear-button
            :data-testid="`${props.dataTestid}-NameInput`"
            :placeholder="isEditMode ? '' : 'Введите название'"
          />
        </div>

        <!-- Цвет -->
        <div class="short-information__category" data-tour-id="ModalTag-Color">
          <h4 class="short-information__category-title">Цвет</h4>
          <div class="tag-modal__colors">
            <button
              v-for="c in TAG_COLORS"
              :key="c.var"
              class="tag-modal__color-btn"
              :class="{
                'tag-modal__color-btn--active': state.form.color === c.var
              }"
              :style="{ backgroundColor: c.var }"
              @click="state.form.color = c.var"
            >
              <YIcon
                v-if="state.form.color === c.var"
                name="delivered"
                :color="c.dark ? '#fff' : '#333'"
                :height="16"
                :width="16"
              />
            </button>
          </div>
        </div>

        <!-- Описание -->
        <div
          class="short-information__category"
          data-tour-id="ModalTag-Description"
        >
          <h4 class="short-information__category-title">Описание</h4>
          <YTextarea
            v-model="state.form.description"
            maxlength="300"
            placeholder="Введите описание"
            type="minor"
            :data-testid="`${props.dataTestid}-DescriptionTextarea`"
          />
        </div>
      </section>
    </template>

    <template #bottom>
      <div class="tag-modal__buttons">
        <div class="tag-modal__buttons-left">
          <YButton
            data-tour-id="ModalTag-Cancel"
            type="outline"
            :data-testid="`${props.dataTestid}-CancelBtn`"
            @click="handleCancel"
          >
            Отменить
          </YButton>

          <YButton
            v-permission-disabled="tagSavePermission"
            data-tour-id="ModalTag-Save"
            :data-testid="`${props.dataTestid}-SaveBtn`"
            :disabled="state.isSubmitted || !state.form.label.trim()"
            @click="handleSave"
          >
            Сохранить
          </YButton>
        </div>

        <YButton
          v-if="isEditMode"
          v-permission-disabled="PROJECTS_PERMISSIONS.archive"
          data-tour-id="ModalTag-Archive"
          type="outline"
          :data-testid="`${props.dataTestid}-DeleteBtn`"
          @click="state.isConfirmOpen = true"
        >
          В Архив
        </YButton>
      </div>

      <ModalConfirm
        data-testid="TagModal-ConfirmDelete"
        :open="state.isConfirmOpen"
        @unmount-close="state.isConfirmOpen = false"
        @unmount-confirm="handleDelete"
      >
        <template #title>Архивирование тега</template>
        Вы уверены, что хотите перенести тег «{{ state.form.label }}» в архив?
      </ModalConfirm>
    </template>
  </ModalRight>
</template>

<script setup lang="ts">
import { useTour } from '@/extensions/use-tour';
import type { TourStep } from '@/stores/onboarding';
import { modalTagEditTour } from './modal-tag-edit.tour';
import { modalTagTour } from './modal-tag.tour';
import { computed, reactive, useId, watch } from 'vue';
import ModalRight from '@/UI/ModalRight.vue';
import ModalConfirm from '@/UI/ModalConfirm.vue';
import { PROJECTS_PERMISSIONS } from '@/utils/permissions/permission-policies';

export interface ITagForm {
  value: string;
  label: string;
  color: string;
  description: string;
}

interface ColorItem {
  var: string;
  dark: boolean;
  bg: string;
}

export interface ITagModalProps {
  open: boolean;
  dataTestid?: string;
  tag?: ITagForm | null;
}

const props = withDefaults(defineProps<ITagModalProps>(), {
  dataTestid: 'TagModal',
  tag: null
});

const emit = defineEmits<{
  (e: 'unmount-close'): void;
  (e: 'unmount-save', form: ITagForm): void;
  (e: 'unmount-delete', value: string): void;
}>();

const isEditMode = computed(() => !!props.tag);
/** Право сохранения зависит от режима создания или редактирования тега. */
const tagSavePermission = computed(() =>
  isEditMode.value ? PROJECTS_PERMISSIONS.update : PROJECTS_PERMISSIONS.create
);

const TAG_COLORS: ColorItem[] = [
  {
    var: 'var(--neutral-text, var(--text-secondary))',
    dark: true,
    bg: '#E8E8E8'
  },
  { var: 'var(--tag-pink, #FE3A8B)', dark: true, bg: '#FFE0EB' },
  { var: 'var(--tag-purple, #793AFF)', dark: true, bg: '#EDE5FF' },
  { var: 'var(--text-brand, #548CF6)', dark: true, bg: '#DBE4FF' },
  { var: 'var(--tag-blue, #3AD8FF)', dark: true, bg: '#D4F4F9' },
  { var: 'var(--semantic-success, #0FBE3F)', dark: true, bg: '#D8F2DA' },
  { var: 'var(--tag-orange, #FFCC00)', dark: false, bg: '#FFF3BF' },
  { var: 'var(--semantic-error, #FF6868)', dark: true, bg: '#FFE0E0' }
];

const state = reactive({
  isConfirmOpen: false,
  isSubmitted: false,
  form: {
    value: '',
    label: '',
    color: TAG_COLORS[0].var,
    description: ''
  }
});

watch(
  () => props.open,
  () => {
    if (props.open) {
      state.isSubmitted = false;
      if (props.tag) {
        state.form.value = props.tag.value;
        state.form.label = props.tag.label;
        state.form.color = props.tag.color;
        state.form.description = props.tag.description;
      } else {
        state.form.value = '';
        state.form.label = '';
        state.form.color = TAG_COLORS[0].var;
        state.form.description = '';
      }
    }
  }
);

const handleCancel = (): void => {
  emit('unmount-close');
};

const handleSave = (): void => {
  if (state.isSubmitted || !state.form.label.trim()) return;
  state.isSubmitted = true;
  emit('unmount-save', {
    value: state.form.value || `tag_${Date.now()}`,
    label: state.form.label,
    color: state.form.color,
    description: state.form.description
  });
};

const handleDelete = (): void => {
  state.isConfirmOpen = false;
  if (props.tag) {
    emit('unmount-delete', props.tag.value);
  }
};

/** Подбирает шаги для текущего режима и ограничивает подсветку открытым окном. */
const tagTourSteps = computed<TourStep[]>(() => {
  const steps = isEditMode.value ? modalTagEditTour : modalTagTour;
  const root = '[data-tour-id="ModalTag-Main"]';

  // Закрытый экземпляр формы может ещё присутствовать в DOM во время анимации.
  return steps.map(step =>
    step.attachTo.element === root
      ? step
      : { ...step, attachTo: { element: `${root} ${step.attachTo.element}` } }
  );
});

const { startThisTour } = useTour(`modal-tag-tour-${useId()}`, tagTourSteps);
</script>

<style scoped>
@import url('@/assets/style/short-information.css');

/* Палитра цветов (как в колонках) */
.tag-modal__colors {
  display: flex;
  gap: 20px;
}

.tag-modal__color-btn {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition:
    transform 0.1s,
    box-shadow 0.1s;
  padding: 0;
}

.tag-modal__color-btn:hover {
  transform: scale(1.15);
}

.tag-modal__color-btn--active {
  outline: none;
}

/* Кнопки */
.tag-modal__buttons {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
}

.tag-modal__buttons-left {
  display: flex;
  gap: 20px;
}

.tag-modal :deep(.modal-right__main_with-bottom) {
  padding-bottom: 0;
}

.tag-modal :deep(.modal-right__content_with-bottom) {
  gap: 15px;
}

:deep(fieldset.input-yui-kit input.input-yui-kit__input) {
  font-size: 14px;
  line-height: 21px;
}

:deep(fieldset.input-yui-kit textarea.input-yui-kit__input) {
  border: 0;
  border-radius: 5px;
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
  border: 1px solid var(--text-brand);
  border-radius: 5px;
}
</style>
