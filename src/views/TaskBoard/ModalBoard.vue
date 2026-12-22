<template>
  <ModalRight
    class="board-modal short-information__modal"
    :data-testid="props.dataTestid"
    :data-tour-id="
      props.open
        ? isEditMode
          ? 'ModalBoard-Edit'
          : 'ModalBoard-Main'
        : undefined
    "
    :open="props.open"
    @unmount-close="handleCancel"
    @unmount-support="startThisTour"
  >
    <template #title>
      {{ isEditMode ? 'Редактирование доски' : 'Создание доски' }}
    </template>

    <template #default>
      <section
        class="short-information"
        :data-testid="`${props.dataTestid}-Section`"
        :inert="props.board?.isArchived || undefined"
      >
        <!-- Наименование -->
        <div class="short-information__category" data-tour-id="ModalBoard-Name">
          <h4 class="short-information__category-title">Наименование:</h4>
          <YInput
            v-model="boardName"
            class="minor"
            hide-clear-button
            :data-testid="`${props.dataTestid}-NameInput`"
            :placeholder="isEditMode ? '' : 'Введите наименование'"
          />
        </div>

        <div class="short-information__category">
          <BoardUserFilter
            v-model="boardMembers"
            class="board-modal__filter"
            data-tour-id="ModalBoard-Members"
            default-option="Не выбран"
            title="Участники:"
            :data-testid="`${props.dataTestid}-MembersFilter`"
            :options="props.usersOptions"
          />
        </div>

        <!-- Период выполнения -->
        <div
          class="short-information__category"
          data-tour-id="ModalBoard-Period"
        >
          <h4 class="short-information__category-title">Период выполнения:</h4>
          <YCalendar
            is-range
            :data-testid="`${props.dataTestid}-DateRange`"
            :range="state.range"
            @change="handleRangeChange"
          />
        </div>
      </section>
    </template>

    <template #bottom>
      <div class="board-modal__buttons">
        <div class="board-modal__buttons-left">
          <YButton
            data-tour-id="ModalBoard-Cancel"
            type="outline"
            :data-testid="`${props.dataTestid}-CancelBtn`"
            @click="handleCancel"
          >
            Отменить
          </YButton>

          <YButton
            v-if="!props.board?.isArchived"
            v-permission-disabled="boardSavePermission"
            :data-testid="`${props.dataTestid}-SaveBtn`"
            :data-tour-id="isEditMode ? 'ModalBoard-Save' : 'ModalBoard-Create'"
            :disabled="props.isSaving || !state.form.name.trim()"
            @click="handleSave"
          >
            {{ isEditMode ? 'Сохранить' : 'Создать' }}
          </YButton>
        </div>

        <YButton
          v-if="isEditMode && !props.board?.isArchived"
          v-permission-disabled="PROJECTS_PERMISSIONS.archive"
          data-tour-id="ModalBoard-Archive"
          type="outline"
          :data-testid="`${props.dataTestid}-DeleteBtn`"
          :disabled="props.isSaving"
          @click="state.isConfirmOpen = true"
        >
          В Архив
        </YButton>
        <YButton
          v-else-if="props.board?.isArchived"
          v-permission-disabled="PROJECTS_PERMISSIONS.update"
          data-tour-id="ModalBoard-Restore"
          type="outline"
          :data-testid="`${props.dataTestid}-RestoreBtn`"
          :disabled="props.isSaving"
          @click="handleRestore"
          >Вернуть из архива</YButton
        >
      </div>

      <ModalConfirm
        data-testid="BoardModal-ConfirmDelete"
        :open="state.isConfirmOpen"
        @unmount-close="state.isConfirmOpen = false"
        @unmount-confirm="handleDelete"
      >
        <template #title>Архивирование доски</template>
        Вы уверены, что хотите перенести доску «{{ state.form.name }}» в архив?
      </ModalConfirm>
    </template>
  </ModalRight>
</template>

<script setup lang="ts">
import { useTour } from '@/extensions/use-tour';
import { modalBoardEditTour } from './modal-board-edit.tour';
import { modalBoardTour } from './modal-board.tour';
import { computed, reactive, useId, watch } from 'vue';
import ModalRight from '@/UI/ModalRight.vue';
import ModalConfirm from '@/UI/ModalConfirm.vue';
import BoardUserFilter from './BoardUserFilter.vue';
import { PROJECTS_PERMISSIONS } from '@/utils/permissions/permission-policies';
import type { IBoardForm, IBoardModalProps } from './interface/board-modal';

const props = withDefaults(defineProps<IBoardModalProps>(), {
  dataTestid: 'BoardModal',
  isSaving: false,
  board: null,
  usersOptions: () => []
});

const emit = defineEmits<{
  (e: 'unmount-close'): void;
  (e: 'unmount-save', form: IBoardForm): void;
  (e: 'unmount-delete', id: number): void;
  (e: 'unmount-restore', id: number): void;
}>();

const isEditMode = computed(() => !!props.board);
/** Право сохранения зависит от режима создания или редактирования доски. */
const boardSavePermission = computed(() =>
  isEditMode.value ? PROJECTS_PERMISSIONS.update : PROJECTS_PERMISSIONS.create
);
const BOARD_TITLE_MAX_LENGTH = 255;

const state = reactive({
  isConfirmOpen: false,
  membersEdited: false,
  range: { start: null as Date | null, end: null as Date | null },
  form: {
    name: '',
    startDate: null as Date | null,
    endDate: null as Date | null,
    membersIds: [] as string[]
  }
});

const boardName = computed({
  get: (): string => state.form.name,
  set: (value: string): void => {
    state.form.name = value.slice(0, BOARD_TITLE_MAX_LENGTH);
  }
});

/** Не даёт форме выбрать пользователя вне переданного состава проекта. */
const boardMembers = computed<string[]>({
  get: (): string[] => state.form.membersIds,
  set: (membersIds: string[]): void => {
    const allowed = new Set(props.usersOptions.map(user => user.key));
    state.membersEdited = true;
    state.form.membersIds = [...new Set(membersIds)].filter(id =>
      allowed.has(id)
    );
  }
});

/** Обновляет поздно загруженные варианты, не отменяя ручной выбор или очистку. */
watch(
  () => props.usersOptions,
  options => {
    if (!props.open) return;
    const allowed = new Set(options.map(user => user.key));
    const selected = state.membersEdited
      ? state.form.membersIds
      : props.board?.membersIds ?? [...allowed];
    state.form.membersIds = selected.filter(id => allowed.has(id));
  }
);

watch(
  () => props.open,
  () => {
    if (props.open) {
      state.membersEdited = false;
      const allowed = new Set(props.usersOptions.map(user => user.key));
      state.form.membersIds = (props.board?.membersIds ?? [...allowed]).filter(
        id => allowed.has(id)
      );
      if (props.board) {
        // Режим редактирования: startDate = заданная или дата создания
        const createdDate = new Date(props.board.createdAt);
        const start = props.board.startDate ?? createdDate;
        state.form.name = props.board.title;
        state.form.startDate = start;
        state.form.endDate = props.board.endDate;
        state.range = { start, end: props.board.endDate };
      } else {
        // Режим создания: startDate = сегодня
        const today = new Date();
        state.form.name = '';
        state.form.startDate = today;
        state.form.endDate = null;
        state.range = { start: today, end: null };
      }
    }
  },
  { immediate: true }
);

const handleRangeChange = (val: { start: Date | null; end: Date | null }) => {
  // Если пользователь сбросил startDate — откатываемся к дате создания (если edit) или сегодняшней
  const fallback = props.board ? new Date(props.board.createdAt) : new Date();
  state.form.startDate = val.start ?? fallback;
  state.form.endDate = val.end;
};

const handleCancel = (): void => {
  if (props.isSaving) return;
  emit('unmount-close');
};

const handleSave = (): void => {
  if (props.isSaving || !state.form.name.trim()) return;
  emit('unmount-save', {
    ...state.form,
    name: state.form.name.slice(0, BOARD_TITLE_MAX_LENGTH),
    // Сервер сам включает весь актуальный проект при создании, если состав не меняли вручную.
    membersIds: state.membersEdited ? [...state.form.membersIds] : undefined
  });
};

const handleDelete = (): void => {
  if (props.isSaving) return;
  state.isConfirmOpen = false;
  if (props.board) {
    emit('unmount-delete', props.board.id);
  }
};

/** Возвращает доску вместе с задачами через её штатный сервис. */
const handleRestore = (): void => {
  if (props.isSaving || !props.board?.isArchived) return;
  emit('unmount-restore', props.board.id);
};

const { startThisTour } = useTour(
  `modal-board-tour-${useId()}`,
  computed(() => (isEditMode.value ? modalBoardEditTour : modalBoardTour))
);
</script>

<style scoped>
@import url('@/assets/style/short-information.css');

.board-modal__filter {
  --options-max-height: 280px;
}

.board-modal :deep(.date-picker-yui-kit__header),
.board-modal :deep(.date-picker-yui-kit__header-btn) {
  height: 44px;
}

.board-modal
  :deep(
    .date-picker-yui-kit__header-btn.date-picker-yui-kit__header-btn_range-view
  ) {
  height: 34px;
}

.board-modal :deep(.date-picker-close-yui-kit) {
  width: 24px !important;
  height: 24px !important;
  min-width: 24px !important;
  min-height: 24px !important;
  padding: 0 !important;
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
}

.board-modal__buttons {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
}

.board-modal__buttons-left {
  display: flex;
  gap: 20px;
}

.board-modal :deep(.modal-right__main_with-bottom) {
  padding-bottom: 0;
}

.board-modal :deep(.modal-right__content_with-bottom) {
  gap: 15px;
}
</style>
