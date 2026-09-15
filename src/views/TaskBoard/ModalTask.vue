<template>
  <ModalRight
    class="task-modal short-information__modal"
    :class="{ 'task-modal--expanded': state.isExpanded }"
    :data-testid="props.dataTestid"
    :open="props.open"
    @keydown.capture="handleSaveShortcut"
    @unmount-close="handleCancel"
    data-tour-id="ModalTask-Main"
    @unmount-support="startThisTour"
  >
    <template #default>
      <div
        class="task-modal__body"
        :class="{ 'task-modal__body--expanded': state.isExpanded }"
      >
        <!-- === Шапка с номером задачи === -->
        <div class="task-modal__header">
          <YTooltip
            hint="Свернуть/развернуть"
            position="bottom-center"
            size="small"
          >
            <YButton
              class="task-modal__expand-btn"
              type="secondary"
              :data-testid="`${props.dataTestid}-ExpandBtn`"
              @click="toggleExpanded"
              data-tour-id="ModalTask-Button-Deistvie1-1"
            >
              <YIcon
                color="var(--text-disabled)"
                name="sidebar"
                :height="24"
                :width="24"
              />
            </YButton>
          </YTooltip>
          <YTooltip
            v-if="parentTask"
            hint="Родительская задача"
            position="bottom-center"
            size="small"
          >
            <span
              class="task-modal__parent-number"
              @click.stop="emit('open-parent', parentTask.id)"
            >
              {{ props.prefix ? props.prefix + '-' : '№'
              }}{{ parentTask.taskNumber }}
            </span>
          </YTooltip>
          <span v-if="parentTask" class="task-modal__number-separator">/</span>
          <span v-if="hasPersistedTask" class="task-modal__number-text"
            >{{ props.prefix ? props.prefix + '-' : '№'
            }}{{ state.taskNumber }}</span
          >
          <span v-else class="task-modal__number-text">{{ draftTitle }}</span>
          <div v-if="hasPersistedTask" class="task-modal__header-actions">
            <YTooltip
              hint="Поделиться задачей"
              position="bottom-center"
              size="small"
            >
              <YButton
                class="task-modal__header-action"
                type="secondary"
                :data-testid="`${props.dataTestid}-LinkBtn`"
                @click.stop="copyTaskLink"
                data-tour-id="ModalTask-Button-Deistvie2-2"
              >
                <YIcon
                  color="var(--text-disabled)"
                  name="link"
                  :height="24"
                  :width="24"
                />
              </YButton>
            </YTooltip>
            <YTooltip hint="Удалить" position="bottom-center" size="small">
              <YButton
                class="task-modal__header-action"
                type="secondary"
                :data-testid="`${props.dataTestid}-DeleteBtn`"
                @click.stop="emit('unmount-delete', state.taskNumber)"
                data-tour-id="ModalTask-Button-Deistvie3-3"
              >
                <YIcon
                  color="var(--text-disabled)"
                  name="delete-small"
                  :height="24"
                  :width="24"
                />
              </YButton>
            </YTooltip>
          </div>
        </div>
        <hr class="task-modal__divider" />
        <!-- Колонки -->
        <div
          class="task-modal__columns"
          :class="{ 'task-modal__columns--expanded': state.isExpanded }"
        >
          <!-- Левая колонка -->
          <div class="task-modal__left">
            <!-- === Секция 1: Заголовок + атрибуты === -->
            <section class="task-modal__section task-modal__attributes">
              <!-- Наименование задачи -->
              <input
                ref="titleInputRef"
                v-model="state.form.title"
                class="task-modal__title-input"
                maxlength="255"
                placeholder="Наименование задачи"
                :data-testid="`${props.dataTestid}-TitleInput`"
                data-tour-id="ModalTask-Field-NaimenovanieZadachi-1"
              />
              <!-- Атрибуты -->
              <div class="task-modal__attr-list">
                <div class="task-modal__attr-row">
                  <div class="task-modal__attr-label">
                    <YIcon
                      color="var(--text-secondary)"
                      name="project"
                      :height="16"
                      :width="16"
                    />
                    <span>Проект</span>
                  </div>
                  <TaskLocationPicker
                    v-model:board-id="locationState.boardId"
                    v-model:column-id="locationState.columnId"
                    v-model:project-id="locationState.projectId"
                    :board-disabled="shouldLockProjectAndBoard"
                    :board-options="locationState.boards"
                    :column-options="locationState.columns"
                    :data-testid="`${props.dataTestid}-LocationPicker`"
                    :disabled="!canChangeLocation"
                    :is-boards-loading="locationState.isBoardsLoading"
                    :is-columns-loading="locationState.isColumnsLoading"
                    :is-projects-loading="locationState.isProjectsLoading"
                    :project-disabled="shouldLockProjectAndBoard"
                    :project-options="locationState.projects"
                    @select-board="handleLocationBoardChange"
                    @select-project="handleLocationProjectChange"
                  />
                </div>
                <div v-if="canChangeParent" class="task-modal__attr-row">
                  <div class="task-modal__attr-label">
                    <YIcon
                      color="var(--text-secondary)"
                      name="parent"
                      :height="16"
                      :width="16"
                    />
                    <span>Родительская задача</span>
                  </div>
                  <YBaseFilter
                    v-model="parentTaskFilterValue"
                    class="task-modal__compact-filter task-modal__parent-filter"
                    default-option="Не выбрана"
                    title=""
                    is-posible-to-clear
                    is-search
                    is-use-anchor
                    :data-testid="`${props.dataTestid}-ParentFilter`"
                    :options="parentTaskFilterOptions"
                    @change="handleParentTaskFilterChange"
                    @unmount-open="handleParentTaskFilterOpenChange"
                    data-tour-id="ModalTask-Filter-Filtr1-1"
                  />
                </div>
                <div class="task-modal__attr-row">
                  <div class="task-modal__attr-label">
                    <YIcon
                      color="var(--text-secondary)"
                      name="task-status"
                      :height="16"
                      :width="16"
                    />
                    <span>Утверждено в работу</span>
                  </div>
                  <YFilterTag
                    class="task-modal__approval-tag"
                    title="Не выбран"
                    show-clear-button
                    :data-testid="`${props.dataTestid}-ApprovalFilter`"
                    :icon-name="''"
                    :multiply="false"
                    :options="approvalOptions"
                    :selected-values="
                      state.form.approvalStatus
                        ? [state.form.approvalStatus]
                        : []
                    "
                    @change="
                      vals => (state.form.approvalStatus = vals[0] || '')
                    "
                    data-tour-id="ModalTask-Filter-NeVybran-2"
                  />
                </div>
                <div class="task-modal__attr-row">
                  <div class="task-modal__attr-label">
                    <YIcon
                      color="var(--text-secondary)"
                      name="task-priority"
                      :height="16"
                      :width="16"
                    />
                    <span>Приоритет</span>
                  </div>
                  <TaskPrioritySelect
                    v-model="state.form.priority"
                    :data-testid="`${props.dataTestid}-PrioritySelect`"
                  />
                </div>
                <div class="task-modal__attr-row">
                  <div class="task-modal__attr-label">
                    <YIcon
                      color="var(--text-secondary)"
                      name="task-assignees"
                      :height="16"
                      :width="16"
                    />
                    <span>Исполнители</span>
                  </div>
                  <BoardUserFilter
                    v-model="state.form.assigneeIds"
                    class="task-modal__compact-filter"
                    default-option="Не выбран"
                    :data-testid="`${props.dataTestid}-AssigneesFilter`"
                    :options="usersOptions"
                    data-tour-id="ModalTask-Filter-Filtr3-3"
                  />
                </div>
                <div class="task-modal__attr-row">
                  <div class="task-modal__attr-label">
                    <YIcon
                      color="var(--text-secondary)"
                      name="task-tags"
                      :height="16"
                      :width="16"
                    />
                    <span>Теги</span>
                  </div>
                  <TaskTagsSelect
                    v-model="state.form.tags"
                    :data-testid="`${props.dataTestid}-TagsSelect`"
                    :options="tagOptions"
                  />
                </div>
                <div class="task-modal__attr-row">
                  <div class="task-modal__attr-label">
                    <YIcon
                      color="var(--text-secondary)"
                      name="task-due-date"
                      :height="16"
                      :width="16"
                    />
                    <span>Дата выполнения</span>
                  </div>
                  <div class="task-modal__due-date" @click="handleCalendarOpen">
                    <YCalendar
                      :data-testid="`${props.dataTestid}-DueDate`"
                      :set-date="state.form.dueDate"
                      @change="val => (state.form.dueDate = val)"
                    />
                  </div>
                </div>
              </div>
            </section>
            <!-- === Секция 2: Описание (tiptap) === -->
            <section class="task-modal__section task-modal__description">
              <TiptapEditor
                placeholder="Описание задачи"
                media-slider
                :data-testid="`${props.dataTestid}-Description`"
                :model-value="state.form.description"
                :upload-fn="uploadTaskContentFile"
                @update:model-value="handleDescriptionUpdate"
                @uploading-change="isTaskContentUploading = $event"
              />
            </section>
            <!-- === Секция 2.5: Подзадачи === -->
            <section
              v-if="props.task && !props.task.parentTaskId"
              class="task-modal__section task-modal__subtasks"
            >
              <div class="task-modal__subtasks-header">
                <div class="task-modal__subtasks-title-group">
                  <span class="task-modal__subtasks-title">Подзадачи</span>
                  <span
                    v-if="subtasks.length"
                    class="task-modal__subtasks-count"
                    >({{ subtasks.length }})</span
                  >
                </div>
                <YButton
                  v-if="canCreateSubtasks"
                  class="task-modal__add-subtask-btn"
                  size="small"
                  type="primary"
                  :data-testid="`${props.dataTestid}-AddSubtaskBtn`"
                  @click="handleAddSubtask"
                  data-tour-id="ModalTask-Button-DobavitPodzadachu-4"
                >
                  <template v-slot:left-icon>
                    <YIcon name="plus" :height="14" :width="14" />
                  </template>
                  Добавить подзадачу
                </YButton>
              </div>
              <!-- Список подзадач -->
              <div v-if="subtasks.length" class="task-modal__subtasks-list">
                <div
                  v-for="group in groupedSubtasks"
                  :key="group.key"
                  class="task-modal__subtasks-group"
                  :data-testid="`${props.dataTestid}-Subtasks-${group.key}`"
                >
                  <div class="task-modal__subtasks-group-header">
                    <span class="task-modal__subtasks-group-title">
                      {{ group.title }}
                    </span>
                    <span class="task-modal__subtasks-group-count">
                      ({{ group.tasks.length }})
                    </span>
                  </div>
                  <div class="task-modal__subtasks-group-list">
                    <div
                      v-for="sub in group.tasks"
                      :key="sub.id"
                      class="task-modal__subtask-row"
                    >
                      <!-- Клик по номеру/названию → открыть подзадачу -->
                      <div
                        class="task-modal__subtask-info"
                        @click="emit('open-subtask', sub.id)"
                      >
                        <span class="task-modal__subtask-number"
                          >{{ props.prefix ? props.prefix + '-' : '#'
                          }}{{ sub.taskNumber }}</span
                        >
                        <span class="task-modal__subtask-name">{{
                          sub.title
                        }}</span>
                      </div>
                      <!-- Inline-контролы -->
                      <div class="task-modal__subtask-controls" @click.stop>
                        <!-- Приоритет -->
                        <div class="task-modal__subtask-ctrl">
                          <TaskPrioritySelect
                            :model-value="sub.priority"
                            :placeholder="sub.priority ? '' : '—'"
                            @update:model-value="
                              val =>
                                emit('update-subtask', sub.id, 'priority', val)
                            "
                          />
                        </div>
                        <!-- Теги -->
                        <div
                          v-if="sub.tags.length"
                          class="task-modal__subtask-ctrl"
                        >
                          <TaskTagsSelect
                            fixed-dropdown
                            :model-value="sub.tags"
                            :options="tagOptions"
                            @update:model-value="
                              val => emit('update-subtask', sub.id, 'tags', val)
                            "
                          />
                        </div>
                        <!-- Дата -->
                        <div
                          v-if="sub.dueDate"
                          class="task-modal__subtask-ctrl"
                          @click="handleCalendarOpen"
                        >
                          <YCalendar
                            is-small
                            :set-date="sub.dueDate"
                            @change="
                              val =>
                                emit('update-subtask', sub.id, 'dueDate', val)
                            "
                          />
                        </div>
                        <!-- Исполнители -->
                        <BoardUserFilter
                          v-if="sub.assigneeIds.length"
                          class="task-modal__subtask-assignees"
                          variant="task-card"
                          :data-testid="`${props.dataTestid}-Subtask-${sub.id}-Assignees`"
                          :model-value="sub.assigneeIds"
                          :options="usersOptions"
                          @update:model-value="
                            val =>
                              emit('update-subtask', sub.id, 'assigneeIds', val)
                          "
                          data-tour-id="ModalTask-Filter-Filtr4-4"
                        />
                        <YBadges
                          class="task-modal__subtask-column-badge"
                          type="blue"
                          disabled
                          :data-testid="`${props.dataTestid}-Subtask-${sub.id}-Column-Badge`"
                          :text="getSubtaskColumnTitle(sub.columnId)"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>
            <!-- === Секция 3: Комментарии (вертикальный режим) === -->
            <section
              v-show="!state.isExpanded"
              class="task-modal__section task-modal__comments-section"
            >
              <div
                ref="compactCommentsTarget"
                class="task-modal__comments-target"
              ></div>
            </section>
          </div>
          <!-- Правая колонка (только в expanded) -->
          <div v-show="state.isExpanded" class="task-modal__right">
            <div
              ref="expandedCommentsTarget"
              class="task-modal__comments-target"
            ></div>
          </div>
          <Teleport
            v-if="props.open && activeCommentsTarget"
            :to="activeCommentsTarget"
          >
            <TaskComments
              :key="props.task?.id ?? 'draft'"
              :board-id="props.boardId"
              :data-testid="
                state.isExpanded
                  ? `${props.dataTestid}-CommentsExpanded`
                  : `${props.dataTestid}-Comments`
              "
              :project-id="props.projectId"
              :tags="props.tagOptions"
              :task-id="props.task?.id"
              :users="props.users"
            />
          </Teleport>
        </div>
      </div>
    </template>
    <template #bottom>
      <div class="task-modal__bottom-buttons">
        <YButton
          type="outline"
          :data-testid="`${props.dataTestid}-CancelBtn`"
          :disabled="props.isSaving"
          @click="handleCancel"
          data-tour-id="ModalTask-Button-Otmenit-5"
        >
          Отменить
        </YButton>
        <YButton
          :aria-busy="props.isSaving || isTaskContentUploading"
          :data-testid="`${props.dataTestid}-SaveBtn`"
          :disabled="
            props.isSaving || isTaskContentUploading || !state.form.title.trim()
          "
          @click="handleSave"
          data-tour-id="ModalTask-Button-Sohranit-6"
        >
          {{ props.task ? 'Сохранить' : 'Создать' }}
        </YButton>
      </div>
    </template>
  </ModalRight>
</template>
<script setup lang="ts">
import { useTour } from '@/extensions/use-tour';import { modalTaskTour } from './modal-task.tour';import { computed, nextTick, reactive, ref, watch } from 'vue';import { useRoute } from 'vue-router';import ModalRight from '@/UI/ModalRight.vue';import TiptapEditor from '@/components/TiptapEditor/TiptapEditor.vue';import TaskComments from '@/views/TaskBoard/TaskComments.vue';import TaskPrioritySelect from '@/views/TaskBoard/TaskPrioritySelect.vue';import TaskTagsSelect from '@/views/TaskBoard/TaskTagsSelect.vue';import BoardUserFilter from '@/views/TaskBoard/BoardUserFilter.vue';import TaskLocationPicker from '@/views/TaskBoard/TaskLocationPicker.vue';import type { TagOption } from '@/views/TaskBoard/TaskTagsSelect.vue';import type { ITask } from '@/views/TaskBoard/TaskCard.vue';import type { ITaskBoardColumn } from '@/stores/task-board';import type { IBoardUserOption } from '@/stores/task-board-projects';import { useBoardNotifications } from '@/views/TaskBoard/composables/useBoardNotifications';import useBoardApi, { extractBoardApiError } from '@/api/board';import type {  ITaskLocation,  ITaskLocationOption} from '@/views/TaskBoard/interface/task-location';import type {  ISubtaskGroup,  ITaskParentOption} from '@/views/TaskBoard/interface/task-modal';import {  deleteTaskDraft,  ITaskDraftContext,  loadTaskDraft,  saveTaskDraft} from '@/views/TaskBoard/composables/useTaskDrafts';defineOptions({ name: 'ModalTask' });const TASK_MODAL_EXPANDED_STORAGE_KEY = 'task-board-task-modal-expanded';const readExpandedPreference = (): boolean => {  if (typeof window === 'undefined') {    return false;  }  try {    return (      window.localStorage.getItem(TASK_MODAL_EXPANDED_STORAGE_KEY) === 'true'    );  } catch {    return false;  }};const writeExpandedPreference = (value: boolean): void => {  if (typeof window === 'undefined') {    return;  }  try {    window.localStorage.setItem(TASK_MODAL_EXPANDED_STORAGE_KEY, String(value));  } catch {    // Режим продолжает работать в текущей сессии, даже если storage недоступен.  }};export interface IModalTaskProps {  open: boolean;  isSaving?: boolean;  prefix?: string;  dataTestid?: string;  columnId?: number | null;  projectId?: number | null;  boardId?: number | null;  draftKind?: 'task' | 'subtask';  draftParentTaskId?: number | null;  tagOptions?: TagOption[];  users?: IBoardUserOption[];  columns?: ITaskBoardColumn[];  /** Все задачи проекта — для поиска подзадач */  allTasks?: ITask[];  task?: {    id: number;    taskNumber: number;    title: string;    description: string;    assigneeIds: string[];    priority: string;    tags: string[];    dueDate: Date | null;    approvalStatus: string;    columnId: number | null;    parentTaskId?: number | null;  } | null;}const props = withDefaults(defineProps<IModalTaskProps>(), {  dataTestid: 'ModalTask',  isSaving: false,  columnId: null,  projectId: null,  boardId: null,  draftKind: 'task',  draftParentTaskId: null,  prefix: '',  tagOptions: () => [],  users: () => [],  columns: () => [],  allTasks: () => [],  task: null});export interface ITaskSavePayload {  title: string;  description: string;  descriptionChanged: boolean;  columnId: number | null;  parentTaskId?: number | null;  assigneeIds: string[];  priority: string;  tags: string[];  dueDate: Date | null;  approvalStatus: string;  taskNumber: number;  location: ITaskLocation;  locationFallbackUsed: boolean;}const emit = defineEmits<{  (e: 'unmount-close'): void;  (e: 'unmount-delete', taskNumber: number): void;  (e: 'open-subtask', taskId: number): void;  (e: 'open-parent', taskId: number): void;  (e: 'create-subtask', parentTaskId: number): void;  (e: 'change-parent', taskId: number, parentTaskId: number | null): void;  (e: 'update-subtask', taskId: number, field: string, value: unknown): void;  (e: 'unmount-save', payload: ITaskSavePayload): void;}>();/** * Ограничивает телепортированный popover календаря границами viewport. * YCalendar открывает popover после клика, поэтому позиция уточняется после * обновления Vue и выполнения браузером layout. */const handleCalendarOpen = (event: MouseEvent): void => {  const trigger = event.currentTarget as HTMLElement | null;  if (!trigger) {    return;  }  nextTick(() => {    window.requestAnimationFrame(() => {      const dialog = trigger.closest<HTMLDialogElement>('dialog.task-modal');      const popovers = dialog?.querySelectorAll<HTMLElement>(        ':scope > .popover-content.popover-show'      );      const popover = popovers?.[popovers.length - 1];      if (!popover) {        return;      }      const viewportGap = 10;      const triggerRect = trigger.getBoundingClientRect();      const popoverRect = popover.getBoundingClientRect();      const preferredLeft = triggerRect.right - popoverRect.width;      const maxLeft = Math.max(        viewportGap,        window.innerWidth - popoverRect.width - viewportGap      );      const left = Math.min(Math.max(viewportGap, preferredLeft), maxLeft);      popover.style.setProperty('--task-calendar-x', `${left}px`);      popover.style.setProperty('--task-calendar-y', `${popoverRect.top}px`);      popover.classList.add('task-modal__calendar-popover');    });  });};const generateTaskNumber = () => Math.floor(1000 + Math.random() * 9000);const usersOptions = computed(() => props.users);const boardApi = useBoardApi();const hasPersistedTask = computed(() => Boolean(props.task?.id));const canChangeSubtaskColumn = computed(  () => Boolean(props.task?.id) && Boolean(props.task?.parentTaskId));/** Определяет создание задачи из уже выбранной колонки доски. */const isCreatingTaskAtFixedLocation = computed(  () =>    props.draftKind === 'task' &&    !hasPersistedTask.value &&    Boolean(props.projectId) &&    Boolean(props.boardId));/** Определяет создание подзадачи с расположением, унаследованным от родителя. */const isCreatingSubtaskAtFixedLocation = computed(  () => props.draftKind === 'subtask' && !hasPersistedTask.value);/** Блокирует изменение проекта и доски там, где доступен только выбор колонки. */const shouldLockProjectAndBoard = computed(  () =>    canChangeSubtaskColumn.value ||    isCreatingTaskAtFixedLocation.value ||    isCreatingSubtaskAtFixedLocation.value);const canChangeLocation = computed(  () =>    (props.draftKind === 'task' && !props.task?.parentTaskId) ||    canChangeSubtaskColumn.value);const canCreateSubtasks = computed(  () => Boolean(props.task?.id) && !props.task?.parentTaskId);const draftTitle = computed(() =>  props.draftKind === 'subtask' ? 'Создание Подзадачи' : 'Создание Задачи');const approvalOptions = computed(() => [  { value: 'yes', label: 'Да', type: 'green' },  { value: 'no', label: 'Нет', type: 'red' }]);const tagOptions = computed(() => props.tagOptions);const route = useRoute();const { showError, showSuccess, showWarning } = useBoardNotifications();const isTaskContentUploading = ref(false);/** * Загружает файл описания напрямую в MinIO и возвращает постоянный публичный URL. */const uploadTaskContentFile = async (file: File): Promise<string> => {  try {    // Board API выдаёт одноразовый адрес именно для бакета текущего сервиса.    const ticket = await boardApi.createTaskContentUpload({      fileName: file.name,      mimeType: file.type || 'application/octet-stream',      size: file.size    });    if (!ticket.ok || !ticket.data?.presignedUrl || !ticket.data?.publicUrl) {      throw new Error(        extractBoardApiError(          ticket.data,          `Не удалось подготовить загрузку файла «${file.name}»`        )      );    }    // Файл идёт из браузера сразу в MinIO, не проходя через board-сервер.    const uploadResponse = await fetch(ticket.data.presignedUrl, {      method: 'PUT',      headers: {        'Content-Type': file.type || 'application/octet-stream'      },      body: file    });    if (!uploadResponse.ok) {      throw new Error(`Не удалось загрузить файл «${file.name}» в хранилище`);    }    return ticket.data.publicUrl;  } catch (error) {    const message =      error instanceof Error        ? error.message        : `Не удалось загрузить файл «${file.name}»`;    showError(message);    throw error;  }};const DRAFT_SAVE_DEBOUNCE_MS = 800;let draftSaveTimer: ReturnType<typeof setTimeout> | null = null;let isHydratingDraft = false;let isDescriptionChangedByUser = false;const state = reactive({  isExpanded: readExpandedPreference(),  isParentTasksLoading: false,  taskNumber: generateTaskNumber(),  form: {    title: '',    description: '',    assigneeIds: [] as string[],    dueDate: null as Date | null,    approvalStatus: '' as string,    priority: '' as string,    tags: [] as string[]  }});const titleInputRef = ref<HTMLInputElement | null>(null);const compactCommentsTarget = ref<HTMLElement | null>(null);const expandedCommentsTarget = ref<HTMLElement | null>(null);const parentTaskCandidates = ref<ITaskParentOption[]>([]);const parentTaskFilterValue = ref('');let parentTaskRequestId = 0;watch(  () => props.task?.parentTaskId,  parentTaskId => {    // Фильтр отражает подтверждённую сервером связь, а не промежуточный выбор.    parentTaskFilterValue.value = parentTaskId ? String(parentTaskId) : '';  },  { immediate: true });/** Приводит дату задачи к стабильному значению для сравнения серверных снимков. */const normalizeTaskSyncDate = (value: Date | null): string | null => {  // Некорректная дата сравнивается как исходная строка и не ломает синхронизацию формы.  if (!value) return null;  const date = value instanceof Date ? value : new Date(value);  return Number.isNaN(date.getTime()) ? String(value) : date.toISOString();};/** Создаёт независимый снимок серверных полей, отображаемых в форме задачи. */const createTaskSyncSnapshot = (task: IModalTaskProps['task']) => {  // Null явно отделяет создание новой задачи от редактирования существующей.  if (!task) return null;  return {    id: task.id,    taskNumber: task.taskNumber,    title: task.title,    description: task.description,    assigneeIds: [...task.assigneeIds],    dueDate: normalizeTaskSyncDate(task.dueDate),    approvalStatus: task.approvalStatus,    priority: task.priority,    tags: [...task.tags],    columnId: task.columnId  };};/** Сравнивает выбранные значения с учётом их порядка в текущей форме. */const areTaskSyncArraysEqual = (left: string[], right: string[]): boolean => {  // Быстрая проверка длины исключает создание дополнительных коллекций.  return (    left.length === right.length &&    left.every((value, index) => value === right[index])  );};let lastSyncedTaskSnapshot = createTaskSyncSnapshot(props.task);/** Возвращает контейнер комментариев для текущего режима без пересоздания раздела. */const activeCommentsTarget = computed(() =>  state.isExpanded ? expandedCommentsTarget.value : compactCommentsTarget.value);/** Устанавливает курсор в конец заголовка только при создании задачи. */const focusCreateTaskTitle = async (): Promise<void> => {  if (!props.open || props.task) return;  await nextTick();  if (!props.open || props.task || !titleInputRef.value) return;  titleInputRef.value.focus({ preventScroll: true });  const cursorPosition = titleInputRef.value.value.length;  titleInputRef.value.setSelectionRange(cursorPosition, cursorPosition);};/** * Обновляет описание и отмечает только пользовательское изменение редактора. */const handleDescriptionUpdate = (value: string): void => {  // Синхронизируем форму для черновика и последующего сохранения.  state.form.description = value;  if (!isHydratingDraft) {    // Программное восстановление задачи или черновика не считается правкой.    isDescriptionChangedByUser = true;  }};const locationState = reactive({  projectId: '',  boardId: '',  columnId: '',  projects: [] as ITaskLocationOption[],  boards: [] as ITaskLocationOption[],  columns: [] as ITaskLocationOption[],  isProjectsLoading: false,  isBoardsLoading: false,  isColumnsLoading: false});let locationRequestId = 0;const getInitialLocation = (): ITaskLocation => ({  projectId: Number(props.projectId || route.params.id),  boardId: Number(props.boardId),  columnId: Number(props.task?.columnId ?? props.columnId)});const mapLocationOptions = (items: any[]): ITaskLocationOption[] =>  items.map(item => ({    key: String(item.id),    value: String(item.title || item.name || `#${item.id}`)  }));const loadLocationColumns = async (  boardId: number,  requestId: number): Promise<void> => {  locationState.isColumnsLoading = true;  try {    const result = await boardApi.fetchBoard(boardId);    if (requestId !== locationRequestId) return;    if (!result.ok) {      throw new Error('fetch board failed');    }    locationState.columns = Array.isArray(result.data?.columns)      ? mapLocationOptions(result.data.columns)      : [];  } finally {    if (requestId === locationRequestId) {      locationState.isColumnsLoading = false;    }  }};const loadLocationBoards = async (  projectId: number,  requestId: number): Promise<void> => {  locationState.isBoardsLoading = true;  try {    const result = await boardApi.fetchProjectBoards(projectId);    if (requestId !== locationRequestId) return;    if (!result.ok) {      throw new Error('fetch boards failed');    }    locationState.boards = Array.isArray(result.data)      ? mapLocationOptions(result.data)      : [];  } finally {    if (requestId === locationRequestId) {      locationState.isBoardsLoading = false;    }  }};const hydrateLocation = async (): Promise<void> => {  const requestId = ++locationRequestId;  const initial = getInitialLocation();  locationState.projectId = initial.projectId ? String(initial.projectId) : '';  locationState.boardId = initial.boardId ? String(initial.boardId) : '';  locationState.columnId = initial.columnId ? String(initial.columnId) : '';  locationState.projects = [];  locationState.boards = [];  locationState.columns = [];  locationState.isProjectsLoading = true;  try {    const result = await boardApi.fetchProjects();    if (requestId !== locationRequestId) return;    if (!result.ok) {      throw new Error('fetch projects failed');    }    locationState.projects = Array.isArray(result.data)      ? result.data.map((project: any) => ({          key: String(project.id),          value: String(project.title)        }))      : [];    if (initial.projectId) {      await loadLocationBoards(initial.projectId, requestId);    }    if (initial.boardId && requestId === locationRequestId) {      await loadLocationColumns(initial.boardId, requestId);    }  } catch {    if (requestId === locationRequestId) {      showError('Не удалось загрузить расположение задачи');    }  } finally {    if (requestId === locationRequestId) {      locationState.isProjectsLoading = false;    }  }};const handleLocationProjectChange = async (  value: string | string[]): Promise<void> => {  const selectedValue = Array.isArray(value) ? value[0] || '' : value;  const requestId = ++locationRequestId;  locationState.projectId = selectedValue;  locationState.boardId = '';  locationState.columnId = '';  locationState.boards = [];  locationState.columns = [];  locationState.isBoardsLoading = false;  locationState.isColumnsLoading = false;  if (selectedValue) {    try {      await loadLocationBoards(Number(selectedValue), requestId);    } catch {      if (requestId === locationRequestId) {        showError('Не удалось загрузить доски проекта');      }    }  }};const handleLocationBoardChange = async (  value: string | string[]): Promise<void> => {  const selectedValue = Array.isArray(value) ? value[0] || '' : value;  const requestId = ++locationRequestId;  locationState.boardId = selectedValue;  locationState.columnId = '';  locationState.columns = [];  locationState.isColumnsLoading = false;  if (selectedValue) {    try {      await loadLocationColumns(Number(selectedValue), requestId);    } catch {      if (requestId === locationRequestId) {        showError('Не удалось загрузить колонки доски');      }    }  }};const resolveLocation = (): {  location: ITaskLocation;  isIncompleteChange: boolean;} => {  const initial = getInitialLocation();  const selected = {    projectId: Number(locationState.projectId),    boardId: Number(locationState.boardId),    columnId: Number(locationState.columnId)  };  const isComplete = Boolean(    selected.projectId && selected.boardId && selected.columnId  );  const hasLocationChange =    selected.projectId !== initial.projectId ||    selected.boardId !== initial.boardId ||    selected.columnId !== initial.columnId;  if (canChangeLocation.value && isComplete) {    return { location: selected, isIncompleteChange: false };  }  locationState.projectId = initial.projectId ? String(initial.projectId) : '';  locationState.boardId = initial.boardId ? String(initial.boardId) : '';  locationState.columnId = initial.columnId ? String(initial.columnId) : '';  return {    location: initial,    isIncompleteChange:      canChangeLocation.value && hasLocationChange && !isComplete  };};const toggleExpanded = (): void => {  state.isExpanded = !state.isExpanded;  writeExpandedPreference(state.isExpanded);};// Подзадачи текущей задачиconst subtasks = computed(() => {  if (!props.task?.id || !props.allTasks) return [];  return props.allTasks.filter(t => t.parentTaskId === props.task!.id);});/** Показывает смену родителя только у сохранённой задачи без собственных подзадач. */const canChangeParent = computed(  () => hasPersistedTask.value && subtasks.value.length === 0);/** Приводит серверный список задач к данным, необходимым выпадающему выбору. */const mapParentTaskCandidates = (tasks: any[]): ITaskParentOption[] => {  // Родителем выбирается только корневая карточка этой доски, кроме текущей задачи.  return tasks    .filter(      task =>        Number.isInteger(Number(task?.id)) &&        !task?.parentTaskId &&        Number(task.id) !== props.task?.id    )    .map(task => ({      id: Number(task.id),      taskNumber: Number(task.taskNumber),      title: String(task.title || ''),      parentTaskId: null    }))    .sort((left, right) => left.taskNumber - right.taskNumber);};/** Приводит задачи к штатному формату вариантов YBaseFilter. */const parentTaskFilterOptions = computed(() =>  parentTaskCandidates.value.map(option => ({    key: String(option.id),    value: `${props.prefix ? `${props.prefix}-` : '№'}${option.taskNumber} ${      option.title    }`.trim()  })));/** Загружает полный набор корневых задач выбранной доски для выбора родителя. */const loadParentTaskCandidates = async (): Promise<void> => {  const requestId = ++parentTaskRequestId;  // Уже загруженные карточки остаются безопасным fallback при сетевой ошибке.  const localCandidates = mapParentTaskCandidates(props.allTasks);  if (!props.boardId) {    parentTaskCandidates.value = localCandidates;    return;  }  state.isParentTasksLoading = true;  try {    // Непагинированный endpoint доски не скрывает родителей из следующих страниц.    const result = await boardApi.fetchBoardTasks(props.boardId);    if (!result.ok || !Array.isArray(result.data)) {      throw new Error('parent tasks request failed');    }    if (requestId === parentTaskRequestId) {      parentTaskCandidates.value = mapParentTaskCandidates(result.data);    }  } catch {    if (requestId === parentTaskRequestId) {      // При ошибке пользователь всё ещё может выбрать уже видимую карточку.      parentTaskCandidates.value = localCandidates;      showError('Не удалось загрузить полный список задач доски');    }  } finally {    if (requestId === parentTaskRequestId) {      state.isParentTasksLoading = false;    }  }};/** Обновляет полный список задач при открытии фильтра родителя. */const handleParentTaskFilterOpenChange = (isOpened: boolean): void => {  if (!isOpened) return;  // Локальные карточки показываются сразу, пока сервер возвращает полный список.  parentTaskCandidates.value = mapParentTaskCandidates(props.allTasks);  void loadParentTaskCandidates();};/** Обрабатывает выбор и штатный сброс родителя из YBaseFilter. */const handleParentTaskFilterChange = (value: string | string[]): void => {  const selectedValue = Array.isArray(value) ? value[0] || '' : value;  const currentValue = props.task?.parentTaskId    ? String(props.task.parentTaskId)    : '';  // До ответа сервера фильтр продолжает показывать подтверждённую связь.  parentTaskFilterValue.value = currentValue;  if (selectedValue && !Number.isInteger(Number(selectedValue))) return;  selectParentTask(selectedValue ? Number(selectedValue) : null);};/** Передаёт выбранного родителя странице и сразу закрывает выпадающий список. */const selectParentTask = (parentTaskId: number | null): void => {  if (!props.task?.id || parentTaskId === props.task.parentTaskId) return;  emit('change-parent', props.task.id, parentTaskId);};/** Возвращает название колонки, которое используется как статус подзадачи. */const getSubtaskColumnTitle = (columnId: number | null): string =>  props.columns.find(column => column.id === columnId)?.title || 'Колонка';/** Группирует подзадачи по колонкам и сохраняет порядок статусов на доске. */const groupedSubtasks = computed<ISubtaskGroup[]>(() => {  // Собираем задачи каждой колонки, не меняя их исходный порядок в общем списке.  const tasksByColumn = new Map<number | null, ITask[]>();  subtasks.value.forEach(subtask => {    // Переиспользуем существующий массив группы или создаём его для нового статуса.    const columnTasks = tasksByColumn.get(subtask.columnId) || [];    // Добавляем подзадачу в конец, чтобы сохранить серверный порядок.    columnTasks.push(subtask);    // Фиксируем группу по идентификатору текущей колонки.    tasksByColumn.set(subtask.columnId, columnTasks);  });  // Индексируем порядок колонок один раз для сортировки сформированных групп.  const columnOrderById = new Map(    props.columns.map(column => [column.id, column.order])  );  // Преобразуем накопленные группы в структуру для шаблона.  return Array.from(tasksByColumn.entries())    .map(([columnId, tasks]) => ({      key: columnId === null ? 'column-unassigned' : `column-${columnId}`,      title: getSubtaskColumnTitle(columnId),      order:        columnId === null          ? Number.MAX_SAFE_INTEGER          : columnOrderById.get(columnId) ?? Number.MAX_SAFE_INTEGER,      tasks    }))    .sort(      (left, right) =>        left.order - right.order || left.title.localeCompare(right.title, 'ru')    );});// Ближайший родитель текущей задачиconst parentTask = computed(() => {  const parentTaskId = props.draftParentTaskId ?? props.task?.parentTaskId;  if (!parentTaskId || !props.allTasks) return null;  return (    props.allTasks.find(t => t.id === parentTaskId) ||    parentTaskCandidates.value.find(task => task.id === parentTaskId) ||    null  );});const getDraftContext = (): ITaskDraftContext => ({  projectId: props.projectId ?? Number(route.params.id),  columnId: props.columnId ?? props.task?.columnId ?? null,  taskId: props.task?.id ?? null,  parentTaskId: props.draftParentTaskId ?? props.task?.parentTaskId ?? null,  modalKind: props.draftKind});const applyBaseFormState = () => {  if (props.task) {    state.form.title = props.task.title;    state.form.description = props.task.description;    state.form.assigneeIds = [...props.task.assigneeIds];    state.form.dueDate = props.task.dueDate      ? new Date(props.task.dueDate)      : null;    state.form.approvalStatus = props.task.approvalStatus;    state.form.priority = props.task.priority;    state.form.tags = [...props.task.tags];    state.taskNumber = props.task.taskNumber;    return;  }  state.form.title = '';  state.form.description = '';  state.form.assigneeIds = [];  state.form.dueDate = null;  state.form.approvalStatus = '';  state.form.priority = '';  state.form.tags = [];  state.taskNumber = generateTaskNumber();};/** Обновляет из нового серверного снимка только поля без локальных правок. */const mergeRemoteTaskIntoForm = async (): Promise<void> => {  const previousSnapshot = lastSyncedTaskSnapshot;  const nextSnapshot = createTaskSyncSnapshot(props.task);  // Новый снимок становится базой для сравнения со следующим WS-событием.  lastSyncedTaskSnapshot = nextSnapshot;  if (    !props.open ||    !previousSnapshot ||    !nextSnapshot ||    previousSnapshot.id !== nextSnapshot.id  ) {    return;  }  isHydratingDraft = true;  try {    // Равенство прежнему снимку означает, что пользователь поле не менял.    if (state.form.title === previousSnapshot.title) {      state.form.title = nextSnapshot.title;    }    if (state.form.description === previousSnapshot.description) {      state.form.description = nextSnapshot.description;    }    if (      areTaskSyncArraysEqual(        state.form.assigneeIds,        previousSnapshot.assigneeIds      )    ) {      state.form.assigneeIds = [...nextSnapshot.assigneeIds];    }    if (      normalizeTaskSyncDate(state.form.dueDate) === previousSnapshot.dueDate    ) {      state.form.dueDate = nextSnapshot.dueDate        ? new Date(nextSnapshot.dueDate)        : null;    }    if (state.form.approvalStatus === previousSnapshot.approvalStatus) {      state.form.approvalStatus = nextSnapshot.approvalStatus;    }    if (state.form.priority === previousSnapshot.priority) {      state.form.priority = nextSnapshot.priority;    }    if (areTaskSyncArraysEqual(state.form.tags, previousSnapshot.tags)) {      state.form.tags = [...nextSnapshot.tags];    }    if (state.taskNumber === previousSnapshot.taskNumber) {      state.taskNumber = nextSnapshot.taskNumber;    }    // Удалённое перемещение применяется, только если пользователь сам не выбирал колонку.    if (locationState.columnId === String(previousSnapshot.columnId || '')) {      locationState.columnId = String(nextSnapshot.columnId || '');    }    // Глубокий watcher формы должен увидеть флаг гидратации до автосохранения черновика.    await nextTick();  } finally {    isHydratingDraft = false;  }};const persistDraftNow = async () => {  if (!props.open) {    return;  }  try {    await saveTaskDraft(getDraftContext(), {      title: state.form.title,      description: state.form.description,      assigneeIds: [...state.form.assigneeIds],      dueDate: state.form.dueDate,      approvalStatus: state.form.approvalStatus,      priority: state.form.priority,      tags: [...state.form.tags],      taskNumber: state.taskNumber    });  } catch {    // draft autosave is best-effort  }};const scheduleDraftSave = () => {  if (!props.open || isHydratingDraft) {    return;  }  if (draftSaveTimer) {    clearTimeout(draftSaveTimer);  }  draftSaveTimer = setTimeout(() => {    void persistDraftNow();  }, DRAFT_SAVE_DEBOUNCE_MS);};watch(  () => ({    title: state.form.title,    description: state.form.description,    assigneeIds: state.form.assigneeIds,    dueDate: state.form.dueDate,    approvalStatus: state.form.approvalStatus,    priority: state.form.priority,    tags: state.form.tags,    taskNumber: state.taskNumber,    open: props.open  }),  () => {    scheduleDraftSave();  },  { deep: true });watch(  () => [    props.open,    props.task?.id,    props.projectId,    props.boardId,    props.columnId,    props.draftParentTaskId  ],  async ([isOpen]) => {    if (!isOpen) {      // Закрытая форма при следующем открытии начинает с последнего серверного снимка.      lastSyncedTaskSnapshot = createTaskSyncSnapshot(props.task);      return;    }    isHydratingDraft = true;    // Каждое открытие начинает отслеживание пользовательских правок заново.    isDescriptionChangedByUser = false;    lastSyncedTaskSnapshot = createTaskSyncSnapshot(props.task);    applyBaseFormState();    void hydrateLocation();    try {      const draft = await loadTaskDraft(getDraftContext());      if (draft) {        state.form.title = draft.title;        state.form.description = draft.description;        state.form.assigneeIds = [...draft.assigneeIds];        state.form.dueDate = draft.dueDate ? new Date(draft.dueDate) : null;        state.form.approvalStatus = draft.approvalStatus;        state.form.priority = draft.priority;        state.form.tags = [...draft.tags];        state.taskNumber = draft.taskNumber;      }    } catch {      // ignore draft restore errors    } finally {      isHydratingDraft = false;      await focusCreateTaskTitle();    }  },  { immediate: true });watch(  () => props.task,  () => {    // Deep-наблюдение охватывает как новый объект ответа, так и обновление на месте.    void mergeRemoteTaskIntoForm();  },  { deep: true });const handleCancel = async () => {  if (props.isSaving) {    return;  }  if (draftSaveTimer) {    clearTimeout(draftSaveTimer);    draftSaveTimer = null;  }  await persistDraftNow();  emit('unmount-close');};const copyTaskLink = async () => {  if (!props.task?.id) {    showError('Ссылка доступна только для сохраненной задачи');    return;  }  const url = new URL(window.location.href);  url.searchParams.set('task', String(props.task.id));  try {    const tempElement = document.createElement('textarea');    tempElement.value = url.toString();    const openDialogs = document.querySelectorAll('dialog[open]');    const lastDialog = openDialogs.length      ? openDialogs[openDialogs.length - 1]      : null;    if (lastDialog) {      lastDialog.append(tempElement);    } else {      document.body.append(tempElement);    }    tempElement.select();    tempElement.setSelectionRange(0, 99999);    document.execCommand('copy');    tempElement.remove();    showSuccess('Ссылка на задачу скопирована');  } catch {    showError('Не удалось скопировать ссылку');  }};/** Передаёт форму родителю только один раз за цикл сохранения. */const handleSave = (): void => {  if (isTaskContentUploading.value) {    showWarning('Дождитесь завершения загрузки файла');    return;  }  if (props.isSaving || !state.form.title.trim()) return;  if (draftSaveTimer) {    clearTimeout(draftSaveTimer);    draftSaveTimer = null;  }  const { location, isIncompleteChange } = resolveLocation();  emit('unmount-save', {    title: state.form.title,    description: state.form.description,    descriptionChanged: isDescriptionChangedByUser,    columnId: props.columnId,    parentTaskId: props.draftParentTaskId ?? props.task?.parentTaskId ?? null,    assigneeIds: state.form.assigneeIds,    priority: state.form.priority,    tags: state.form.tags,    dueDate: state.form.dueDate,    approvalStatus: state.form.approvalStatus,    taskNumber: state.taskNumber,    location,    locationFallbackUsed: isIncompleteChange  });};const handleSaveShortcut = (event: KeyboardEvent): void => {  const isSaveShortcut =    (event.ctrlKey || event.metaKey) &&    !event.altKey &&    !event.shiftKey &&    event.code === 'KeyS';  if (!props.open || !isSaveShortcut) {    return;  }  event.preventDefault();  event.stopPropagation();  if (event.repeat || event.isComposing) {    return;  }  handleSave();};const handleAddSubtask = () => {  if (!canCreateSubtasks.value || !props.task?.id) return;  // Закрываем текущий модал и просим ProjectPage открыть новый с parentTaskId  emit('create-subtask', props.task.id);};watch(  () => props.open,  async isOpen => {    if (isOpen) {      return;    }    if (draftSaveTimer) {      clearTimeout(draftSaveTimer);      draftSaveTimer = null;    }    if (      !props.task &&      !state.form.title.trim() &&      !state.form.description.trim()    ) {      try {        await deleteTaskDraft(getDraftContext());      } catch {        // ignore cleanup errors      }    }  });const { startThisTour } = useTour('modal-task-tour', modalTaskTour);
</script>
<style scoped>
.task-modal {
  --task-modal-main-content-width: 750px;
  --task-modal-expanded-comments-width: clamp(420px, calc(35vw - 30px), 570px);
} /* === Ширина модала (как у доски) === */
.task-modal :deep(.modal-yui-kit__modal-content) {
  width: min(calc(var(--task-modal-main-content-width) + 30px + 30px), 100vw);
} /* === Расширенный модал === */
.task-modal.task-modal--expanded :deep(.modal-yui-kit__modal-content) {
  width: min(
    calc(
      var(--task-modal-main-content-width) + 20px +
        var(--task-modal-expanded-comments-width) + 30px + 30px
    ),
    100vw
  );
} /* === Body === */
.task-modal__body {
  display: flex;
  flex-direction: column;
  height: 100%;
} /* === Columns wrapper === */
.task-modal__columns {
  display: flex;
  flex-direction: column;
  flex: 1;
  overflow: hidden;
}
.task-modal__columns--expanded {
  flex-direction: row;
  margin-top: 20px;
}
.task-modal__left {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow-y: auto;
  overflow-x: hidden;
  min-width: 0;
}
.task-modal__columns--expanded .task-modal__left {
  box-sizing: border-box;
  flex: 0 1 calc(var(--task-modal-main-content-width) + 20px);
  padding-right: 20px;
} /* В expanded убираем нижний border у описания */
.task-modal__columns--expanded .task-modal__description {
  border-bottom: none;
}
.task-modal__right {
  box-sizing: border-box;
  width: auto;
  flex: 0 1 var(--task-modal-expanded-comments-width);
  display: flex;
  flex-direction: column;
  border-left: 1px solid var(--border-table);
  padding-left: 20px;
  padding-top: 20px;
  overflow-y: auto;
  overflow-x: hidden;
  min-width: 0;
} /* === Шапка === */
.task-modal__header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 15px;
}
.task-modal__divider {
  border: none;
  border-top: 1px solid var(--border-table);
  margin: 0;
}
.task-modal__number-text {
  font-size: 14px;
  color: var(--text-secondary);
}
.task-modal__header-actions {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-left: auto;
}
.task-modal__header-action {
  width: 42px;
  min-height: 40px;
  background: none;
  border: none;
  cursor: pointer;
  padding: 4px;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.15s;
}
.task-modal__parent-filter :deep(.filter__options) {
  box-sizing: border-box;
  width: min(360px, calc(100vw - 32px));
  max-width: calc(100vw - 32px);
}
.task-modal__expand-btn {
  width: 42px;
  min-height: 40px;
  background: none;
  border: none;
  cursor: pointer;
  padding: 4px;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.15s;
} /* === Номер родительской задачи (inline) === */
.task-modal__parent-number {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-brand, #407bff);
  cursor: pointer;
  transition: opacity 0.15s;
}
.task-modal__parent-number:hover {
  opacity: 0.7;
}
.task-modal__number-separator {
  font-size: 14px;
  color: var(--text-disabled);
  margin: 0;
} /* === Секции === */
.task-modal__section {
  padding: 16px 0;
}
.task-modal__attributes {
  padding-top: 20px;
  border-bottom: 1px solid var(--border-table);
}
.task-modal__description {
  border-bottom: 1px solid var(--border-table);
  flex: 1;
  min-height: 180px;
  position: relative;
  z-index: 2;
}
.task-modal__comments-section {
  padding-top: 16px;
  position: relative;
  z-index: 1;
  min-width: 0;
  overflow-x: hidden;
}
.task-modal__comments-target {
  display: contents;
} /* В обычном режиме список растёт по контенту и прокручивается вместе с левой колонкой. */
.task-modal__comments-section :deep(.comments-container) {
  height: auto;
}
.task-modal__comments-section :deep(.center_block),
.task-modal__right :deep(.center_block) {
  height: auto;
  padding-bottom: 0;
} /* В широком режиме комментарии занимают доступную высоту правой колонки. */
.task-modal__right :deep(.comments-container) {
  height: 100%;
  min-height: 0;
} /* === Title input === */
.task-modal__title-input {
  width: 100%;
  border: none;
  outline: none;
  font-size: 20px;
  font-weight: 400;
  color: var(--text-primary);
  padding: 0;
  margin-bottom: 12px;
  background: transparent;
  box-sizing: border-box;
}
.task-modal__title-input::placeholder {
  color: var(--text-disabled);
} /* === Атрибуты === */
.task-modal__attr-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.task-modal__attr-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  min-height: 32px;
}
.task-modal__attr-label {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  font-weight: bold;
  color: var(--text-secondary);
}
.task-modal__attr-value {
  background: none;
  border: 1px solid var(--border-table, #e8e8e8);
  border-radius: 5px;
  padding: 4px 12px;
  font-size: 13px;
  cursor: pointer;
  transition:
    background 0.15s,
    border-color 0.15s;
}
.task-modal__attr-value--empty {
  color: var(--text-secondary);
}
.task-modal__attr-value:hover {
  background: var(--table-surface-hover, #f2f7ff);
  border-color: var(--text-brand);
} /* === Дата === */
.task-modal__attr-date {
  display: flex;
  align-items: center;
  gap: 6px;
}
.task-modal__attr-date-text {
  font-size: 13px;
  color: var(--text-disabled);
  letter-spacing: 1px;
} /* === Общий компактный фильтр для атрибутов === */
.task-modal__compact-filter {
  --filter-padding: 7px 10px;
  --board-user-filter-options-left: auto;
  --board-user-filter-options-right: 0;
  margin-left: auto;
  width: fit-content;
}
.task-modal__compact-filter :deep(.select-list-yui-kit) {
  --width: fit-content;
  position: relative;
}
.task-modal__compact-filter :deep(.filter__header) {
  height: 34px;
  border: 1px solid var(--border-table);
  border-radius: 10px;
}
.task-modal__compact-filter :deep(.filter__header-title:empty) {
  display: none;
}
.task-modal__compact-filter :deep(.filter__header:hover) {
  background: var(--table-surface-hover, #f2f7ff);
  border-color: transparent;
}
.task-modal__compact-filter
  :deep(.filter__options-badge.default-yui-kit span.badges-text) {
  color: var(--text-secondary);
  background-color: var(--surface-input-secondary);
}
.task-modal__compact-filter :deep(.filter__values) {
  right: 0;
  left: auto;
} /* === Фильтр утверждения (YFilterTag компактный) === */
.task-modal__approval-tag {
  margin-left: auto;
  width: fit-content;
}
.task-modal__approval-tag :deep(.filter-yui-kit__wrapper) {
  height: 34px;
  padding: 7px 10px;
  border: 1px solid var(--border-table);
  border-radius: 10px;
  gap: 5px;
}
.task-modal__approval-tag :deep(.filter-yui-kit__wrapper:hover) {
  background: var(--table-surface-hover, #f2f7ff);
}
.task-modal__approval-tag :deep(.filter-yui-kit__select-wrapper) {
  right: 0;
  left: auto;
  min-width: 120px;
  width: auto;
} /* Скрываем дивидер когда ничего не выбрано */
.task-modal__approval-tag
  :deep(
    .filter-yui-kit__select-list.selected-yui-kit:not(
        :has(.green-yui-kit, .red-yui-kit)
      )
      + .filter-yui-kit__select__divider
  ) {
  display: none;
} /* Скрываем иконку фильтра */
.task-modal__approval-tag :deep(.filter-yui-kit__wrapper > .icon-yui-kit) {
  display: none;
} /* Скрываем badge «Все» (класс default-yui-kit) */
.task-modal__approval-tag :deep(.base-yui-kit.default-yui-kit) {
  display: none;
} /* Когда тег выбран — скрываем title «Не выбрано» */
.task-modal__approval-tag
  :deep(.filter-yui-kit__wrapper:has(.green-yui-kit, .red-yui-kit) > span) {
  display: none;
} /* Стиль span «Не выбрано» — точно как badge default-yui-kit */
.task-modal__approval-tag :deep(.filter-yui-kit__wrapper > span) {
  font-size: 12px;
  font-weight: 700;
  color: var(--text-secondary);
  background-color: var(--surface-input-secondary);
  padding: 2px 6px 3px 6px;
  border-radius: 5px;
  line-height: normal;
} /* === Дата выполнения (компактный) === */
.task-modal__due-date {
  margin-left: auto;
  width: fit-content;
}
.task-modal__due-date :deep(.date-picker-yui-kit__header-btn) {
  --header-padding: 7px 10px;
  --border: var(--border-table);
  padding-left: 10px;
  height: 34px;
  box-sizing: border-box;
}
.task-modal__due-date
  :deep(.date-picker-yui-kit__header-btn > .icon-yui-kit:first-child) {
  display: none;
}
.task-modal__due-date :deep(.date-picker-yui-kit__header-btn:hover) {
  background: var(--table-surface-hover, #f2f7ff);
}
.task-modal__due-date :deep(.date-picker-yui-kit__wrapper) {
  position: relative;
  z-index: 100;
}
.task-modal__due-date :deep(.date-picker-close-yui-kit) {
  padding: 0;
  min-height: auto;
  min-width: auto;
} /* === Нижние кнопки === */
.task-modal__bottom-buttons {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
}
.task-modal :deep(.modal-right__bottom) {
  z-index: 1000;
  flex: 0 0 auto;
  isolation: isolate;
  background-color: var(--surface-overlay, #fff);
} /* === Подзадачи === */
.task-modal__subtasks {
  padding-top: 16px;
  border-bottom: 1px solid var(--border-table);
}
.task-modal__subtasks-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
}
.task-modal__subtasks-title-group {
  display: flex;
  align-items: center;
  gap: 8px;
}
.task-modal__subtasks-title {
  font-size: 14px;
  font-weight: bold;
  color: var(--text-secondary);
}
.task-modal__subtasks-count {
  font-size: 14px;
  font-weight: bold;
  color: var(--text-secondary);
}
.task-modal__subtasks-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 8px;
}
.task-modal__subtasks-group,
.task-modal__subtasks-group-list {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 2px;
}
.task-modal__subtasks-group-header {
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 2px 8px 4px;
}
.task-modal__subtasks-group-title,
.task-modal__subtasks-group-count {
  color: var(--text-secondary);
  font-size: 12px;
  font-weight: 600;
  line-height: 16px;
}
.task-modal__subtasks-group-count {
  color: var(--text-disabled);
}
.task-modal__subtask-row {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 8px;
  border-radius: 6px;
  transition: background 0.12s;
}
.task-modal__subtask-row:hover {
  background: var(--table-surface-hover, #f2f7ff);
}
.task-modal__subtask-info {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 1;
  min-width: 0;
  cursor: pointer;
}
.task-modal__subtask-number {
  font-size: 12px;
  font-weight: 600;
  color: var(--text-secondary, var(--text-secondary));
  flex-shrink: 0;
}
.task-modal__subtask-name {
  font-size: 13px;
  color: var(--text-primary, #333);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  transition: color 0.12s;
}
.task-modal__subtask-controls {
  display: flex;
  align-items: center;
  gap: 4px;
  flex-shrink: 0;
  max-width: 50%;
}
.task-modal__subtask-assignees {
  flex: 0 0 auto;
}
.task-modal__subtask-column-badge {
  flex: 0 0 auto;
  max-width: 140px;
}
.task-modal__subtask-column-badge :deep(.badges-text) {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.task-modal__subtask-ctrl {
  display: flex;
  align-items: center;
} /* === Приоритет (компакт, как в TaskCard) === */
.task-modal__subtask-ctrl :deep(.priority-select__trigger) {
  height: 20px;
  min-width: 20px;
  padding: 0 4px;
  border-radius: 5px;
  background: var(--surface-overlay, #f8f9fd);
  border: none;
  gap: 2px;
  align-items: center;
  overflow: visible;
}
.task-modal__subtask-ctrl
  :deep(.priority-select__trigger .priority-select__badge) {
  display: none;
}
.task-modal__subtask-ctrl
  :deep(.priority-select__trigger .priority-select__clear) {
  display: none;
}
.task-modal__subtask-ctrl :deep(.priority-select__placeholder) {
  font-size: 13px;
  font-weight: 400;
  padding: 0 2px;
  background: none;
  color: var(--text-disabled);
  line-height: 20px;
} /* === Теги (компакт, как в TaskCard) === */
.task-modal__subtask-ctrl :deep(.tags-select__trigger) {
  height: 20px;
  padding: 0 4px;
  border-radius: 5px;
  background: var(--surface-overlay, #f8f9fd);
  border: none;
  gap: 3px;
  min-height: auto;
}
.task-modal__subtask-ctrl :deep(.tags-select__trigger > .tags-select__badge) {
  padding: 2px 6px 3px;
  font-size: 12px;
  font-weight: 700;
  border-radius: 5px;
}
.task-modal__subtask-ctrl :deep(.tags-select__trigger .tags-select__count) {
  font-size: 12px;
}
.task-modal__subtask-ctrl :deep(.tags-select__clear) {
  display: none;
}
.task-modal__subtask-ctrl :deep(.tags-select__placeholder) {
  font-size: 10px;
  padding: 0;
  background: none;
  color: var(--text-secondary);
} /* === Дата (компакт, как в TaskCard) === */
.task-modal__subtask-ctrl :deep(.date-picker-yui-kit__header-btn) {
  height: 20px;
  padding: 0 6px;
  border-radius: 5px;
  font-size: 11px;
  gap: 4px;
  border: 0.5px solid var(--border-table);
  background: transparent;
  color: var(--text-secondary);
}
.task-modal__subtask-ctrl :deep(.date-picker-yui-kit__header-btn:hover) {
  background: var(--table-surface-hover, #f5f5f5);
}
.task-modal__subtask-ctrl
  :deep(.date-picker-yui-kit__header-btn .icon-yui-kit) {
  width: 12px;
  height: 12px;
}
.task-modal__subtask-ctrl :deep(.date-picker-close-yui-kit) {
  display: none;
}
.task-modal__subtask-ctrl :deep(.date-picker-yui-kit__header-btn__dash) {
  font-size: 11px;
} /* Календарь попап — не выходит за правый край */
.task-modal__subtask-ctrl :deep(.popover-content) {
  right: 0 !important;
  left: auto !important;
  z-index: 9999;
} /* Аватарки исполнителей */
.task-modal__subtask-avatars {
  display: flex;
  align-items: center;
  gap: -4px;
}
.task-modal__subtask-avatar {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: var(--surface-overlay, #d6e4ff);
  color: var(--text-brand, #407bff);
  font-size: 9px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1.5px solid var(--surface-overlay, #fff);
  margin-left: -4px;
}
.task-modal__subtask-avatar:first-child {
  margin-left: 0;
}
.task-modal__subtask-avatar-more {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: var(--background-light-color, #f0f0f5);
  color: var(--text-secondary, var(--text-secondary));
  font-size: 9px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1.5px solid var(--surface-overlay, #fff);
  margin-left: -4px;
}
.task-modal__add-subtask-btn {
  transform: scale(0.75);
  transform-origin: right center;
}
</style>
<!-- Unscoped: разрешаем overflow для дропдаунов подзадач внутри модала -->
<style>
.theme-dark .task-modal__subtask-number {
  color: var(--text-primary, #fff);
}
.theme-dark .task-modal__subtask-ctrl .date-picker-yui-kit__header-btn,
.theme-dark .task-modal__subtask-ctrl .date-picker-yui-kit__header-btn:hover {
  border-color: transparent;
  background: var(--surface-overlay, #373d51);
} /* YCalendar переносит popover прямо в dialog и рассчитывает координаты окна. */
.task-modal > .popover-content {
  position: fixed !important;
  max-inline-size: calc(100dvw - 20px);
  z-index: 9999 !important;
} /* Уточненная после открытия позиция календаря перекрывает расчет YCalendar. */
.task-modal > .popover-content.task-modal__calendar-popover {
  inset-block-start: 0 !important;
  inset-inline-start: 0 !important;
  inset-inline-end: auto !important;
  transform: translate(
    var(--task-calendar-x),
    var(--task-calendar-y)
  ) !important;
} /* Подзадача с открытым дропдауном — поднять z-index */
.task-modal__subtask-row {
  position: relative;
}
.task-modal__subtask-row:has(.priority-select__dropdown),
.task-modal__subtask-row:has(.tags-select__dropdown),
.task-modal__subtask-row:has(.popover-content.popover-show) {
  z-index: 200;
}
.task-modal__description:has(.content-editor-slash-menu),
.task-modal__description:has(.formatting-toolbar),
.task-modal__description:has(.tiptap-editor__table-toolbar) {
  z-index: 300;
} /* Снимаем overflow со ВСЕЙ цепочки контейнеров когда дропдаун открыт */
.task-modal .modal-yui-kit__modal-content:has(.priority-select__dropdown),
.task-modal .modal-yui-kit__modal-content:has(.tags-select__dropdown),
.task-modal .modal-yui-kit__modal-content:has(.popover-content.popover-show),
.task-modal .modal-yui-kit__modal-content:has(.content-editor-slash-menu) {
  overflow: visible !important;
}
.task-modal .modal-right__content:has(.priority-select__dropdown),
.task-modal .modal-right__content:has(.tags-select__dropdown),
.task-modal .modal-right__content:has(.popover-content.popover-show),
.task-modal .modal-right__content:has(.content-editor-slash-menu) {
  overflow: visible !important;
}
.task-modal .modal-right__main:has(.priority-select__dropdown),
.task-modal .modal-right__main:has(.tags-select__dropdown),
.task-modal .modal-right__main:has(.popover-content.popover-show),
.task-modal .modal-right__main:has(.content-editor-slash-menu) {
  overflow: visible !important;
}
.task-modal__body:has(.priority-select__dropdown),
.task-modal__body:has(.tags-select__dropdown),
.task-modal__body:has(.popover-content.popover-show),
.task-modal__body:has(.content-editor-slash-menu) {
  overflow: visible !important;
}
.task-modal__columns:has(.priority-select__dropdown),
.task-modal__columns:has(.tags-select__dropdown),
.task-modal__columns:has(.popover-content.popover-show),
.task-modal__columns:has(.content-editor-slash-menu) {
  overflow: visible !important;
}
.task-modal__left:has(.priority-select__dropdown),
.task-modal__left:has(.tags-select__dropdown),
.task-modal__left:has(.popover-content.popover-show),
.task-modal__left:has(.content-editor-slash-menu) {
  overflow: visible !important;
}
.task-modal__subtasks:has(.priority-select__dropdown),
.task-modal__subtasks:has(.tags-select__dropdown),
.task-modal__subtasks:has(.popover-content.popover-show) {
  overflow: visible !important;
} /* Дропдаун с высоким z-index */
.task-modal__subtask-ctrl .priority-select__dropdown,
.task-modal__subtask-ctrl .tags-select__dropdown {
  z-index: 9999 !important;
}
.task-modal__subtask-ctrl .popover-content {
  z-index: 9999 !important;
} /* Дропдаун — position absolute, привязка к правому краю */
.task-modal__subtask-ctrl .priority-select__dropdown {
  position: absolute !important;
  top: 100% !important;
  right: 0 !important;
  left: auto !important;
  min-width: 180px;
}
.task-modal__subtask-ctrl .tags-select__dropdown {
  position: absolute !important;
  top: 100% !important;
  right: 0 !important;
  left: auto !important;
  min-width: 200px;
}
</style>
<template>
  <ModalRight
    class="task-modal short-information__modal"
    :class="{ 'task-modal--expanded': state.isExpanded }"
    :data-save-state="saveStatus"
    :data-testid="props.dataTestid"
    :open="props.open"
    @click.capture="handleTaskFieldClickCapture"
    @compositionend.capture="handleCompositionEnd"
    @compositionstart.capture="isTextComposing = true"
    @focusout.capture="handleAutosaveBlur"
    @keydown="handleTaskEscape"
    @keydown.capture="handleSaveShortcut"
    @keyup.capture="handleTaskFieldClickCapture"
    @unmount-close="handleCancel"
  >
    <template #default>
      <div
        class="task-modal__body"
        :class="{ 'task-modal__body--expanded': state.isExpanded }"
      >
        <!-- === Шапка с номером задачи === -->
        <div class="task-modal__header">
          <YTooltip
            hint="Свернуть/развернуть"
            position="bottom-center"
            size="small"
          >
            <YButton
              class="task-modal__expand-btn"
              type="secondary"
              :data-testid="`${props.dataTestid}-ExpandBtn`"
              @click="toggleExpanded"
            >
              <YIcon
                color="var(--text-disabled)"
                name="sidebar"
                :height="24"
                :width="24"
              />
            </YButton>
          </YTooltip>
          <YTooltip
            v-if="parentTask"
            hint="Родительская задача"
            position="bottom-center"
            size="small"
          >
            <span
              class="task-modal__parent-number"
              @click.stop="emit('open-parent', parentTask.id)"
            >
              {{ props.prefix ? props.prefix + '-' : '№'
              }}{{ parentTask.taskNumber }}
            </span>
          </YTooltip>
          <span v-if="parentTask" class="task-modal__number-separator">/</span>
          <span v-if="hasPersistedTask" class="task-modal__number-text"
            >{{ props.prefix ? props.prefix + '-' : '№'
            }}{{ state.taskNumber }}</span
          >
          <span v-else class="task-modal__number-text">{{ draftTitle }}</span>
          <div v-if="hasPersistedTask" class="task-modal__header-actions">
            <YTooltip
              v-if="canDetachSubtask"
              hint="Открепить"
              position="bottom-center"
              size="small"
            >
              <YButton
                v-permission-disabled="PROJECTS_PERMISSIONS.update"
                class="task-modal__header-action"
                type="secondary"
                :data-testid="`${props.dataTestid}-DetachBtn`"
                @click.stop="emit('detach-subtask', props.task!.id)"
              >
                <YIcon
                  color="var(--text-disabled)"
                  name="git-pull-request"
                  :height="24"
                  :width="24"
                />
              </YButton>
            </YTooltip>
            <YTooltip
              hint="Поделиться задачей"
              position="bottom-center"
              size="small"
            >
              <YButton
                class="task-modal__header-action"
                type="secondary"
                :data-testid="`${props.dataTestid}-LinkBtn`"
                @click.stop="copyTaskLink"
              >
                <YIcon
                  color="var(--text-disabled)"
                  name="link"
                  :height="24"
                  :width="24"
                />
              </YButton>
            </YTooltip>
            <YTooltip hint="В архив" position="bottom-center" size="small">
              <YButton
                v-permission-disabled="PROJECTS_PERMISSIONS.archive"
                class="task-modal__header-action"
                type="secondary"
                :data-testid="`${props.dataTestid}-DeleteBtn`"
                @click.stop="emit('unmount-delete', state.taskNumber)"
              >
                <YIcon
                  color="var(--text-disabled)"
                  name="delete-small"
                  :height="24"
                  :width="24"
                />
              </YButton>
            </YTooltip>
          </div>
        </div>
        <hr class="task-modal__divider" />
        <!-- Колонки -->
        <div
          class="task-modal__columns"
          :class="{ 'task-modal__columns--expanded': state.isExpanded }"
        >
          <!-- Левая колонка -->
          <div class="task-modal__left">
            <!-- === Секция 1: Заголовок + атрибуты === -->
            <section class="task-modal__section task-modal__attributes">
              <!-- Наименование задачи -->
              <input
                ref="titleInputRef"
                v-model="state.form.title"
                class="task-modal__title-input"
                maxlength="255"
                placeholder="Наименование задачи"
                :data-testid="`${props.dataTestid}-TitleInput`"
              />
              <!-- Атрибуты -->
              <div class="task-modal__attr-list">
                <div class="task-modal__attr-row">
                  <div class="task-modal__attr-label">
                    <YIcon
                      color="var(--text-secondary)"
                      name="project"
                      :height="16"
                      :width="16"
                    />
                    <span>Проект</span>
                  </div>
                  <TaskLocationPicker
                    v-model:board-id="locationState.boardId"
                    v-model:column-id="locationState.columnId"
                    v-model:project-id="locationState.projectId"
                    :board-disabled="shouldLockProjectAndBoard"
                    :board-options="locationState.boards"
                    :column-options="locationState.columns"
                    :data-testid="`${props.dataTestid}-LocationPicker`"
                    :disabled="!canChangeLocation"
                    :is-boards-loading="locationState.isBoardsLoading"
                    :is-columns-loading="locationState.isColumnsLoading"
                    :is-projects-loading="locationState.isProjectsLoading"
                    :project-disabled="shouldLockProjectAndBoard"
                    :project-options="locationState.projects"
                    @select-board="handleLocationBoardChange"
                    @select-project="handleLocationProjectChange"
                  />
                </div>
                <div v-if="canChangeParent" class="task-modal__attr-row">
                  <div class="task-modal__attr-label">
                    <YIcon
                      color="var(--text-secondary)"
                      name="parent"
                      :height="16"
                      :width="16"
                    />
                    <span>Родительская задача</span>
                  </div>
                  <YBaseFilter
                    v-model="parentTaskFilterValue"
                    class="task-modal__compact-filter task-modal__parent-filter"
                    default-option="Не выбрана"
                    title=""
                    is-posible-to-clear
                    is-search
                    is-use-anchor
                    :data-testid="`${props.dataTestid}-ParentFilter`"
                    :options="parentTaskFilterOptions"
                    @change="handleParentTaskFilterChange"
                    @unmount-open="handleParentTaskFilterOpenChange"
                  />
                </div>
                <div class="task-modal__attr-row">
                  <div class="task-modal__attr-label">
                    <YIcon
                      color="var(--text-secondary)"
                      name="task-status"
                      :height="16"
                      :width="16"
                    />
                    <span>Утверждено в работу</span>
                  </div>
                  <YFilterTag
                    class="task-modal__approval-tag"
                    title="Не выбран"
                    show-clear-button
                    :data-testid="`${props.dataTestid}-ApprovalFilter`"
                    :icon-name="''"
                    :multiply="false"
                    :options="approvalOptions"
                    :selected-values="
                      state.form.approvalStatus
                        ? [state.form.approvalStatus]
                        : []
                    "
                    @change="
                      vals => (state.form.approvalStatus = vals[0] || '')
                    "
                  />
                </div>
                <div class="task-modal__attr-row">
                  <div class="task-modal__attr-label">
                    <YIcon
                      color="var(--text-secondary)"
                      name="task-priority"
                      :height="16"
                      :width="16"
                    />
                    <span>Приоритет</span>
                  </div>
                  <TaskPrioritySelect
                    v-model="state.form.priority"
                    :data-testid="`${props.dataTestid}-PrioritySelect`"
                  />
                </div>
                <div class="task-modal__attr-row">
                  <div class="task-modal__attr-label">
                    <YIcon
                      color="var(--text-secondary)"
                      name="task-assignees"
                      :height="16"
                      :width="16"
                    />
                    <span>Исполнители</span>
                  </div>
                  <BoardUserFilter
                    v-model="state.form.assigneeIds"
                    class="task-modal__compact-filter"
                    default-option="Не выбран"
                    :data-testid="`${props.dataTestid}-AssigneesFilter`"
                    :options="usersOptions"
                  />
                </div>
                <div class="task-modal__attr-row">
                  <div class="task-modal__attr-label">
                    <YIcon
                      color="var(--text-secondary)"
                      name="task-tags"
                      :height="16"
                      :width="16"
                    />
                    <span>Теги</span>
                  </div>
                  <TaskTagsSelect
                    v-model="state.form.tags"
                    :data-testid="`${props.dataTestid}-TagsSelect`"
                    :options="tagOptions"
                  />
                </div>
                <div class="task-modal__attr-row">
                  <div class="task-modal__attr-label">
                    <YIcon
                      color="var(--text-secondary)"
                      name="task-due-date"
                      :height="16"
                      :width="16"
                    />
                    <span>Дата выполнения</span>
                  </div>
                  <div class="task-modal__due-date" @click="handleCalendarOpen">
                    <YCalendar
                      :data-testid="`${props.dataTestid}-DueDate`"
                      :set-date="state.form.dueDate"
                      @change="val => (state.form.dueDate = val)"
                    />
                  </div>
                </div>
              </div>
            </section>
            <!-- === Секция 2: Описание (tiptap) === -->
            <section class="task-modal__section task-modal__description">
              <TiptapEditor
                placeholder="Описание задачи"
                media-slider
                :data-testid="`${props.dataTestid}-Description`"
                :emit-model-sync="false"
                :model-value="state.form.description"
                :upload-fn="uploadTaskContentFile"
                @update:model-value="handleDescriptionUpdate"
                @uploading-change="handleContentUploading"
              />
            </section>
            <!-- === Секция 2.5: Подзадачи === -->
            <section
              v-if="props.task && !props.task.parentTaskId"
              class="task-modal__section task-modal__subtasks"
            >
              <div class="task-modal__subtasks-header">
                <div class="task-modal__subtasks-title-group">
                  <span class="task-modal__subtasks-title">Подзадачи</span>
                  <span
                    v-if="subtasks.length"
                    class="task-modal__subtasks-count"
                    >({{ subtasks.length }})</span
                  >
                </div>
                <YButton
                  v-if="canCreateSubtasks"
                  v-permission-disabled="PROJECTS_PERMISSIONS.create"
                  class="task-modal__add-subtask-btn"
                  size="small"
                  type="primary"
                  :data-testid="`${props.dataTestid}-AddSubtaskBtn`"
                  @click="handleAddSubtask"
                >
                  <template v-slot:left-icon>
                    <YIcon name="plus" :height="14" :width="14" />
                  </template>
                  Добавить подзадачу
                </YButton>
              </div>
              <!-- Список подзадач -->
              <div v-if="subtasks.length" class="task-modal__subtasks-list">
                <div
                  v-for="group in groupedSubtasks"
                  :key="group.key"
                  class="task-modal__subtasks-group"
                  :data-testid="`${props.dataTestid}-Subtasks-${group.key}`"
                >
                  <div class="task-modal__subtasks-group-header">
                    <span class="task-modal__subtasks-group-title">
                      {{ group.title }}
                    </span>
                    <span class="task-modal__subtasks-group-count">
                      ({{ group.tasks.length }})
                    </span>
                  </div>
                  <div class="task-modal__subtasks-group-list">
                    <div
                      v-for="sub in group.tasks"
                      :key="sub.id"
                      class="task-modal__subtask-row"
                    >
                      <!-- Клик по номеру/названию → открыть подзадачу -->
                      <div
                        class="task-modal__subtask-info"
                        @click="emit('open-subtask', sub.id)"
                      >
                        <span class="task-modal__subtask-number"
                          >{{ props.prefix ? props.prefix + '-' : '#'
                          }}{{ sub.taskNumber }}</span
                        >
                        <span class="task-modal__subtask-name">{{
                          sub.title
                        }}</span>
                      </div>
                      <!-- Inline-контролы -->
                      <div class="task-modal__subtask-controls" @click.stop>
                        <!-- Приоритет -->
                        <div class="task-modal__subtask-ctrl">
                          <TaskPrioritySelect
                            v-permission-disabled="PROJECTS_PERMISSIONS.update"
                            :model-value="sub.priority"
                            :placeholder="sub.priority ? '' : '—'"
                            @update:model-value="
                              val =>
                                emit('update-subtask', sub.id, 'priority', val)
                            "
                          />
                        </div>
                        <!-- Теги -->
                        <div
                          v-if="sub.tags.length"
                          class="task-modal__subtask-ctrl"
                        >
                          <TaskTagsSelect
                            v-permission-disabled="PROJECTS_PERMISSIONS.update"
                            fixed-dropdown
                            :model-value="sub.tags"
                            :options="tagOptions"
                            @update:model-value="
                              val => emit('update-subtask', sub.id, 'tags', val)
                            "
                          />
                        </div>
                        <!-- Дата -->
                        <div
                          v-if="sub.dueDate"
                          class="task-modal__subtask-ctrl"
                          @click="handleCalendarOpen"
                        >
                          <YCalendar
                            is-small
                            :set-date="sub.dueDate"
                            @change="
                              val =>
                                emit('update-subtask', sub.id, 'dueDate', val)
                            "
                          />
                        </div>
                        <YBadges
                          class="task-modal__subtask-column-badge"
                          type="blue"
                          disabled
                          :data-testid="`${props.dataTestid}-Subtask-${sub.id}-Column-Badge`"
                          :text="getSubtaskColumnTitle(sub.columnId)"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>
            <!-- === Секция 3: Комментарии (вертикальный режим) === -->
            <section
              v-show="!state.isExpanded"
              class="task-modal__section task-modal__comments-section"
            >
              <div
                ref="compactCommentsTarget"
                class="task-modal__comments-target"
              ></div>
            </section>
          </div>
          <!-- Правая колонка (только в expanded) -->
          <div v-show="state.isExpanded" class="task-modal__right">
            <div
              ref="expandedCommentsTarget"
              class="task-modal__comments-target"
            ></div>
          </div>
          <Teleport
            v-if="props.open && activeCommentsTarget"
            :to="activeCommentsTarget"
          >
            <TaskComments
              :key="props.task?.id ?? 'draft'"
              :board-id="props.boardId"
              :data-testid="
                state.isExpanded
                  ? `${props.dataTestid}-CommentsExpanded`
                  : `${props.dataTestid}-Comments`
              "
              :project-id="props.projectId"
              :tags="props.tagOptions"
              :task-id="props.task?.id"
              :users="props.users"
            />
          </Teleport>
        </div>
      </div>
    </template>
    <template v-if="!props.task" #bottom>
      <div class="task-modal__bottom-buttons">
        <YButton
          type="outline"
          :data-testid="`${props.dataTestid}-CancelBtn`"
          :disabled="props.isSaving"
          @click="handleCancel"
        >
          Отмена
        </YButton>
        <YButton
          v-permission-disabled="taskSavePermission"
          :aria-busy="props.isSaving || isTaskContentUploading"
          :data-testid="`${props.dataTestid}-SaveBtn`"
          :disabled="
            props.isSaving || isTaskContentUploading || !state.form.title.trim()
          "
          @click="handleSave"
        >
          Создать
        </YButton>
      </div>
    </template>
  </ModalRight>
</template>
<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, reactive, ref, watch } from 'vue';import { useRoute } from 'vue-router';import ModalRight from '@/UI/ModalRight.vue';import TiptapEditor from '@/components/TiptapEditor/TiptapEditor.vue';import TaskComments from '@/views/TaskBoard/TaskComments.vue';import TaskPrioritySelect from '@/views/TaskBoard/TaskPrioritySelect.vue';import TaskTagsSelect from '@/views/TaskBoard/TaskTagsSelect.vue';import BoardUserFilter from '@/views/TaskBoard/BoardUserFilter.vue';import TaskLocationPicker from '@/views/TaskBoard/TaskLocationPicker.vue';import type { TagOption } from '@/views/TaskBoard/TaskTagsSelect.vue';import type { ITask } from '@/views/TaskBoard/TaskCard.vue';import { handleTaskCalendarOpen as handleCalendarOpen } from './utils/task-calendar-position';import { handleTaskFieldClickCapture } from './utils/task-field-popovers';import { useTaskBoardStore, type ITaskBoardColumn } from '@/stores/task-board';import type {  ITaskFormPatch,  TTaskSaveStatus} from './interface/task-autosave';import type { IBoardUserOption } from '@/stores/task-board-projects';import { useBoardNotifications } from '@/views/TaskBoard/composables/useBoardNotifications';import useBoardApi, { extractBoardApiError } from '@/api/board';import type {  ITaskLocation,  ITaskLocationOption} from '@/views/TaskBoard/interface/task-location';import type {  ISubtaskGroup,  ITaskParentOption} from '@/views/TaskBoard/interface/task-modal';import {  deleteTaskDraft,  ITaskDraftContext,  loadTaskDraft,  saveTaskDraft} from '@/views/TaskBoard/composables/useTaskDrafts';import { PROJECTS_PERMISSIONS } from '@/utils/permissions/permission-policies';defineOptions({ name: 'ModalTask' });const TASK_MODAL_EXPANDED_STORAGE_KEY = 'task-board-task-modal-expanded';const readExpandedPreference = (): boolean => {  if (typeof window === 'undefined') {    return false;  }  try {    return (      window.localStorage.getItem(TASK_MODAL_EXPANDED_STORAGE_KEY) === 'true'    );  } catch {    return false;  }};const writeExpandedPreference = (value: boolean): void => {  if (typeof window === 'undefined') {    return;  }  try {    window.localStorage.setItem(TASK_MODAL_EXPANDED_STORAGE_KEY, String(value));  } catch {    // Режим продолжает работать в текущей сессии, даже если storage недоступен.  }};export interface IModalTaskProps {  open: boolean;  isSaving?: boolean;  prefix?: string;  dataTestid?: string;  columnId?: number | null;  projectId?: number | null;  boardId?: number | null;  draftKind?: 'task' | 'subtask';  draftParentTaskId?: number | null;  tagOptions?: TagOption[];  users?: IBoardUserOption[];  columns?: ITaskBoardColumn[];  /** Все задачи проекта — для поиска подзадач */  allTasks?: ITask[];  task?: {    id: number;    taskNumber: number;    title: string;    description: string;    assigneeIds: string[];    priority: string;    tags: string[];    dueDate: Date | null;    approvalStatus: string;    columnId: number | null;    parentTaskId?: number | null;  } | null;}const props = withDefaults(defineProps<IModalTaskProps>(), {  dataTestid: 'ModalTask',  isSaving: false,  columnId: null,  projectId: null,  boardId: null,  draftKind: 'task',  draftParentTaskId: null,  prefix: '',  tagOptions: () => [],  users: () => [],  columns: () => [],  allTasks: () => [],  task: null});export interface ITaskSavePayload {  title: string;  description: string;  descriptionChanged: boolean;  columnId: number | null;  parentTaskId?: number | null;  assigneeIds: string[];  priority: string;  tags: string[];  dueDate: Date | null;  approvalStatus: string;  taskNumber: number;  location: ITaskLocation;  locationFallbackUsed: boolean;}const emit = defineEmits<{  (e: 'location-saved', taskId: number, columnId: number): void;  (e: 'unmount-close'): void;  (e: 'unmount-delete', taskNumber: number): void;  (e: 'open-subtask', taskId: number): void;  (e: 'open-parent', taskId: number): void;  (e: 'create-subtask', parentTaskId: number): void;  (e: 'change-parent', taskId: number, parentTaskId: number | null): void;  (e: 'update-subtask', taskId: number, field: string, value: unknown): void;  (e: 'unmount-save', payload: ITaskSavePayload): void;}>();const generateTaskNumber = () => Math.floor(1000 + Math.random() * 9000);const usersOptions = computed(() => props.users);const boardApi = useBoardApi();const hasPersistedTask = computed(() => Boolean(props.task?.id));/** Право сохранения зависит от режима создания или редактирования задачи. */const taskSavePermission = computed(() =>  hasPersistedTask.value    ? PROJECTS_PERMISSIONS.update    : PROJECTS_PERMISSIONS.create);const canChangeSubtaskColumn = computed(  () => Boolean(props.task?.id) && Boolean(props.task?.parentTaskId));/** Определяет создание задачи из уже выбранной колонки доски. */const isCreatingTaskAtFixedLocation = computed(  () =>    props.draftKind === 'task' &&    !hasPersistedTask.value &&    Boolean(props.projectId) &&    Boolean(props.boardId));/** Определяет создание подзадачи с расположением, унаследованным от родителя. */const isCreatingSubtaskAtFixedLocation = computed(  () => props.draftKind === 'subtask' && !hasPersistedTask.value);/** Блокирует изменение проекта и доски там, где доступен только выбор колонки. */const shouldLockProjectAndBoard = computed(  () =>    canChangeSubtaskColumn.value ||    isCreatingTaskAtFixedLocation.value ||    isCreatingSubtaskAtFixedLocation.value);const canChangeLocation = computed(  () =>    (props.draftKind === 'task' && !props.task?.parentTaskId) ||    canChangeSubtaskColumn.value);const canCreateSubtasks = computed(  () => Boolean(props.task?.id) && !props.task?.parentTaskId);const draftTitle = computed(() =>  props.draftKind === 'subtask' ? 'Создание Подзадачи' : 'Создание Задачи');const approvalOptions = computed(() => [  { value: 'yes', label: 'Да', type: 'green' },  { value: 'no', label: 'Нет', type: 'red' }]);const tagOptions = computed(() => props.tagOptions);const route = useRoute();const { showError, showSuccess, showWarning } = useBoardNotifications();const isTaskContentUploading = ref(false);/** * Загружает файл описания напрямую в MinIO и возвращает постоянный публичный URL. */const uploadTaskContentFile = async (file: File): Promise<string> => {  try {    // Board API выдаёт одноразовый адрес именно для бакета текущего сервиса.    const ticket = await boardApi.createTaskContentUpload({      fileName: file.name,      mimeType: file.type || 'application/octet-stream',      size: file.size    });    if (!ticket.ok || !ticket.data?.presignedUrl || !ticket.data?.publicUrl) {      throw new Error(        extractBoardApiError(          ticket.data,          `Не удалось подготовить загрузку файла «${file.name}»`        )      );    }    // Файл идёт из браузера сразу в MinIO, не проходя через board-сервер.    const uploadResponse = await fetch(ticket.data.presignedUrl, {      method: 'PUT',      headers: {        'Content-Type': file.type || 'application/octet-stream'      },      body: file    });    if (!uploadResponse.ok) {      throw new Error(`Не удалось загрузить файл «${file.name}» в хранилище`);    }    return ticket.data.publicUrl;  } catch (error) {    const message =      error instanceof Error        ? error.message        : `Не удалось загрузить файл «${file.name}»`;    showError(message);    throw error;  }};const DRAFT_SAVE_DEBOUNCE_MS = 800;let draftSaveTimer: ReturnType<typeof setTimeout> | null = null;let isHydratingDraft = false;let isDescriptionChangedByUser = false;const autosaveStore = useTaskBoardStore();const saveStatus = ref<TTaskSaveStatus>('saved');const saveError = ref('');const isClosing = ref(false);const isTextComposing = ref(false);let autosaveTimer: ReturnType<typeof setTimeout> | null = null;let autosaveInFlight: Promise<boolean> | null = null;const state = reactive({  isExpanded: readExpandedPreference(),  isParentTasksLoading: false,  taskNumber: generateTaskNumber(),  form: {    title: '',    description: '',    assigneeIds: [] as string[],    dueDate: null as Date | null,    approvalStatus: '' as string,    priority: '' as string,    tags: [] as string[]  }});const titleInputRef = ref<HTMLInputElement | null>(null);const compactCommentsTarget = ref<HTMLElement | null>(null);const expandedCommentsTarget = ref<HTMLElement | null>(null);const parentTaskCandidates = ref<ITaskParentOption[]>([]);const loadedParentTask = ref<ITaskParentOption | null>(null);const parentTaskFilterValue = ref('');let parentTaskRequestId = 0;watch(  () => props.task?.parentTaskId,  parentTaskId => {    // Фильтр отражает подтверждённую сервером связь, а не промежуточный выбор.    parentTaskFilterValue.value = parentTaskId ? String(parentTaskId) : '';  },  { immediate: true });/** Приводит дату задачи к стабильному значению для сравнения серверных снимков. */const normalizeTaskSyncDate = (value: Date | null): string | null => {  // Некорректная дата сравнивается как исходная строка и не ломает синхронизацию формы.  if (!value) return null;  const date = value instanceof Date ? value : new Date(value);  return Number.isNaN(date.getTime()) ? String(value) : date.toISOString();};/** Создаёт независимый снимок серверных полей, отображаемых в форме задачи. */const createTaskSyncSnapshot = (task: IModalTaskProps['task']) => {  // Null явно отделяет создание новой задачи от редактирования существующей.  if (!task) return null;  return {    id: task.id,    taskNumber: task.taskNumber,    title: task.title,    description: task.description,    assigneeIds: [...task.assigneeIds],    dueDate: normalizeTaskSyncDate(task.dueDate),    approvalStatus: task.approvalStatus,    priority: task.priority,    tags: [...task.tags],    columnId: task.columnId,    updatedAt: (      task as NonNullable<IModalTaskProps['task']> & { updatedAt?: string }    ).updatedAt  };};/** Сравнивает выбранные значения с учётом их порядка в текущей форме. */const areTaskSyncArraysEqual = (left: string[], right: string[]): boolean => {  // Быстрая проверка длины исключает создание дополнительных коллекций.  return (    left.length === right.length &&    left.every((value, index) => value === right[index])  );};let lastSyncedTaskSnapshot = createTaskSyncSnapshot(props.task);/** Возвращает контейнер комментариев для текущего режима без пересоздания раздела. */const activeCommentsTarget = computed(() =>  state.isExpanded ? expandedCommentsTarget.value : compactCommentsTarget.value);/** Устанавливает курсор в конец заголовка только при создании задачи. */const focusCreateTaskTitle = async (): Promise<void> => {  if (!props.open || props.task) return;  await nextTick();  if (!props.open || props.task || !titleInputRef.value) return;  titleInputRef.value.focus({ preventScroll: true });  const cursorPosition = titleInputRef.value.value.length;  titleInputRef.value.setSelectionRange(cursorPosition, cursorPosition);};/** * Обновляет описание и отмечает только пользовательское изменение редактора. */const handleDescriptionUpdate = (value: string): void => {  // Синхронизируем форму для черновика и последующего сохранения.  state.form.description = value;  if (!isHydratingDraft) {    // Программное восстановление задачи или черновика не считается правкой.    isDescriptionChangedByUser = true;  }};const locationState = reactive({  projectId: '',  boardId: '',  columnId: '',  projects: [] as ITaskLocationOption[],  boards: [] as ITaskLocationOption[],  columns: [] as ITaskLocationOption[],  isProjectsLoading: false,  isBoardsLoading: false,  isColumnsLoading: false});let locationRequestId = 0;const getInitialLocation = (): ITaskLocation => ({  projectId: Number(props.projectId || route.params.id),  boardId: Number(props.boardId),  columnId: Number(props.task?.columnId ?? props.columnId)});const mapLocationOptions = (items: any[]): ITaskLocationOption[] =>  items.map(item => ({    key: String(item.id),    value: String(item.title || item.name || `#${item.id}`)  }));const loadLocationColumns = async (  boardId: number,  requestId: number): Promise<void> => {  locationState.isColumnsLoading = true;  try {    const result = await boardApi.fetchBoard(boardId);    if (requestId !== locationRequestId) return;    if (!result.ok) {      throw new Error('fetch board failed');    }    locationState.columns = Array.isArray(result.data?.columns)      ? mapLocationOptions(result.data.columns)      : [];  } finally {    if (requestId === locationRequestId) {      locationState.isColumnsLoading = false;    }  }};const loadLocationBoards = async (  projectId: number,  requestId: number): Promise<void> => {  locationState.isBoardsLoading = true;  try {    const result = await boardApi.fetchProjectBoards(projectId);    if (requestId !== locationRequestId) return;    if (!result.ok) {      throw new Error('fetch boards failed');    }    locationState.boards = Array.isArray(result.data)      ? mapLocationOptions(result.data)      : [];  } finally {    if (requestId === locationRequestId) {      locationState.isBoardsLoading = false;    }  }};const hydrateLocation = async (): Promise<void> => {  const requestId = ++locationRequestId;  const initial = getInitialLocation();  locationState.projectId = initial.projectId ? String(initial.projectId) : '';  locationState.boardId = initial.boardId ? String(initial.boardId) : '';  locationState.columnId = initial.columnId ? String(initial.columnId) : '';  locationState.projects = [];  locationState.boards = [];  locationState.columns = [];  locationState.isProjectsLoading = true;  try {    const result = await boardApi.fetchProjects();    if (requestId !== locationRequestId) return;    if (!result.ok) {      throw new Error('fetch projects failed');    }    locationState.projects = Array.isArray(result.data)      ? result.data.map((project: any) => ({          key: String(project.id),          value: String(project.title)        }))      : [];    if (initial.projectId) {      await loadLocationBoards(initial.projectId, requestId);    }    if (initial.boardId && requestId === locationRequestId) {      await loadLocationColumns(initial.boardId, requestId);    }  } catch {    if (requestId === locationRequestId) {      showError('Не удалось загрузить расположение задачи');    }  } finally {    if (requestId === locationRequestId) {      locationState.isProjectsLoading = false;    }  }};const handleLocationProjectChange = async (  value: string | string[]): Promise<void> => {  const selectedValue = Array.isArray(value) ? value[0] || '' : value;  const requestId = ++locationRequestId;  locationState.projectId = selectedValue;  locationState.boardId = '';  locationState.columnId = '';  locationState.boards = [];  locationState.columns = [];  locationState.isBoardsLoading = false;  locationState.isColumnsLoading = false;  if (selectedValue) {    try {      await loadLocationBoards(Number(selectedValue), requestId);    } catch {      if (requestId === locationRequestId) {        showError('Не удалось загрузить доски проекта');      }    }  }};const handleLocationBoardChange = async (  value: string | string[]): Promise<void> => {  const selectedValue = Array.isArray(value) ? value[0] || '' : value;  const requestId = ++locationRequestId;  locationState.boardId = selectedValue;  locationState.columnId = '';  locationState.columns = [];  locationState.isColumnsLoading = false;  if (selectedValue) {    try {      await loadLocationColumns(Number(selectedValue), requestId);    } catch {      if (requestId === locationRequestId) {        showError('Не удалось загрузить колонки доски');      }    }  }};/** Читает расположение без сброса промежуточного выбора; прежний сброс остаётся только при создании. */const resolveLocation = (  resetIncomplete = false): {  location: ITaskLocation;  isIncompleteChange: boolean;} => {  const initial = getInitialLocation();  const selected = {    projectId: Number(locationState.projectId),    boardId: Number(locationState.boardId),    columnId: Number(locationState.columnId)  };  const isComplete = Boolean(    selected.projectId && selected.boardId && selected.columnId  );  const hasLocationChange =    selected.projectId !== initial.projectId ||    selected.boardId !== initial.boardId ||    selected.columnId !== initial.columnId;  if (canChangeLocation.value && isComplete) {    return { location: selected, isIncompleteChange: false };  }  if (resetIncomplete) {    locationState.projectId = initial.projectId      ? String(initial.projectId)      : '';    locationState.boardId = initial.boardId ? String(initial.boardId) : '';    locationState.columnId = initial.columnId ? String(initial.columnId) : '';  }  return {    location: initial,    isIncompleteChange:      canChangeLocation.value && hasLocationChange && !isComplete  };};const toggleExpanded = (): void => {  state.isExpanded = !state.isExpanded;  writeExpandedPreference(state.isExpanded);};// Подзадачи текущей задачиconst subtasks = computed(() => {  if (!props.task?.id || !props.allTasks) return [];  return props.allTasks.filter(t => t.parentTaskId === props.task!.id);});/** Показывает смену родителя только у сохранённой задачи без собственных подзадач. */const canChangeParent = computed(  () => hasPersistedTask.value && subtasks.value.length === 0);/** Приводит серверный список задач к данным, необходимым выпадающему выбору. */const mapParentTaskCandidates = (tasks: any[]): ITaskParentOption[] => {  // Родителем выбирается только корневая карточка этой доски, кроме текущей задачи.  return tasks    .filter(      task =>        Number.isInteger(Number(task?.id)) &&        !task?.parentTaskId &&        Number(task.id) !== props.task?.id    )    .map(task => ({      id: Number(task.id),      taskNumber: Number(task.taskNumber),      title: String(task.title || ''),      parentTaskId: null    }))    .sort((left, right) => left.taskNumber - right.taskNumber);};/** Приводит задачи к штатному формату вариантов YBaseFilter. */const parentTaskFilterOptions = computed(() =>  mapParentTaskCandidates([    ...props.allTasks,    ...parentTaskCandidates.value,    ...(loadedParentTask.value ? [loadedParentTask.value] : [])  ])    .filter(      (option, index, options) =>        options.findIndex(item => item.id === option.id) === index    )    .map(option => ({      key: String(option.id),      value: `${props.prefix ? `${props.prefix}-` : '№'}${option.taskNumber} ${        option.title      }`.trim()    })));/** Загружает полный набор корневых задач выбранной доски для выбора родителя. */const loadParentTaskCandidates = async (): Promise<void> => {  const requestId = ++parentTaskRequestId;  // Уже загруженные карточки остаются безопасным fallback при сетевой ошибке.  const localCandidates = mapParentTaskCandidates(props.allTasks);  if (!props.boardId) {    parentTaskCandidates.value = localCandidates;    return;  }  state.isParentTasksLoading = true;  try {    // Непагинированный endpoint доски не скрывает родителей из следующих страниц.    const result = await boardApi.fetchBoardTasks(props.boardId);    if (!result.ok || !Array.isArray(result.data)) {      throw new Error('parent tasks request failed');    }    if (requestId === parentTaskRequestId) {      parentTaskCandidates.value = mapParentTaskCandidates(result.data);    }  } catch {    if (requestId === parentTaskRequestId) {      // При ошибке пользователь всё ещё может выбрать уже видимую карточку.      parentTaskCandidates.value = localCandidates;      showError('Не удалось загрузить полный список задач доски');    }  } finally {    if (requestId === parentTaskRequestId) {      state.isParentTasksLoading = false;    }  }};/** Обновляет полный список задач при открытии фильтра родителя. */const handleParentTaskFilterOpenChange = (isOpened: boolean): void => {  if (!isOpened) return;  // Локальные карточки показываются сразу, пока сервер возвращает полный список.  parentTaskCandidates.value = mapParentTaskCandidates(props.allTasks);  void loadParentTaskCandidates();};/** Обрабатывает выбор и штатный сброс родителя из YBaseFilter. */const handleParentTaskFilterChange = (value: string | string[]): void => {  const selectedValue = Array.isArray(value) ? value[0] || '' : value;  const currentValue = props.task?.parentTaskId    ? String(props.task.parentTaskId)    : '';  // До ответа сервера фильтр продолжает показывать подтверждённую связь.  parentTaskFilterValue.value = currentValue;  if (selectedValue && !Number.isInteger(Number(selectedValue))) return;  selectParentTask(selectedValue ? Number(selectedValue) : null);};/** Передаёт выбранного родителя странице и сразу закрывает выпадающий список. */const selectParentTask = (parentTaskId: number | null): void => {  if (!props.task?.id || parentTaskId === props.task.parentTaskId) return;  emit('change-parent', props.task.id, parentTaskId);};/** Возвращает название колонки, которое используется как статус подзадачи. */const getSubtaskColumnTitle = (columnId: number | null): string =>  props.columns.find(column => column.id === columnId)?.title || 'Колонка';/** Группирует подзадачи по колонкам и сохраняет порядок статусов на доске. */const groupedSubtasks = computed<ISubtaskGroup[]>(() => {  // Собираем задачи каждой колонки, не меняя их исходный порядок в общем списке.  const tasksByColumn = new Map<number | null, ITask[]>();  subtasks.value.forEach(subtask => {    // Переиспользуем существующий массив группы или создаём его для нового статуса.    const columnTasks = tasksByColumn.get(subtask.columnId) || [];    // Добавляем подзадачу в конец, чтобы сохранить серверный порядок.    columnTasks.push(subtask);    // Фиксируем группу по идентификатору текущей колонки.    tasksByColumn.set(subtask.columnId, columnTasks);  });  // Индексируем порядок колонок один раз для сортировки сформированных групп.  const columnOrderById = new Map(    props.columns.map(column => [column.id, column.order])  );  // Преобразуем накопленные группы в структуру для шаблона.  return Array.from(tasksByColumn.entries())    .map(([columnId, tasks]) => ({      key: columnId === null ? 'column-unassigned' : `column-${columnId}`,      title: getSubtaskColumnTitle(columnId),      order:        columnId === null          ? Number.MAX_SAFE_INTEGER          : columnOrderById.get(columnId) ?? Number.MAX_SAFE_INTEGER,      tasks    }))    .sort(      (left, right) =>        left.order - right.order || left.title.localeCompare(right.title, 'ru')    );});// Ближайший родитель текущей задачиconst parentTask = computed(() => {  const parentTaskId = props.draftParentTaskId ?? props.task?.parentTaskId;  if (!parentTaskId || !props.allTasks) return null;  return (    props.allTasks.find(t => t.id === parentTaskId) ||    parentTaskCandidates.value.find(task => task.id === parentTaskId) ||    (loadedParentTask.value?.id === parentTaskId      ? loadedParentTask.value      : null) ||    null  );});// Родитель может быть вне загруженной страницы; получаем его сразу при открытии подзадачи.watch(  [() => props.open, () => props.draftParentTaskId ?? props.task?.parentTaskId],  async ([open, parentId], _previous, onCleanup) => {    let cancelled = false;    onCleanup(() => {      cancelled = true;    });    loadedParentTask.value = null;    if (!open || !parentId || parentTask.value) return;    const result = await boardApi.fetchTask(Number(parentId));    if (!cancelled && result.ok && result.data) {      loadedParentTask.value =        mapParentTaskCandidates([result.data])[0] ?? null;    }  },  { immediate: true });const getDraftContext = (): ITaskDraftContext => ({  projectId: props.projectId ?? Number(route.params.id),  columnId: props.columnId ?? props.task?.columnId ?? null,  taskId: props.task?.id ?? null,  parentTaskId: props.draftParentTaskId ?? props.task?.parentTaskId ?? null,  modalKind: props.draftKind});const applyBaseFormState = () => {  if (props.task) {    state.form.title = props.task.title;    state.form.description = props.task.description;    state.form.assigneeIds = [...props.task.assigneeIds];    state.form.dueDate = props.task.dueDate      ? new Date(props.task.dueDate)      : null;    state.form.approvalStatus = props.task.approvalStatus;    state.form.priority = props.task.priority;    state.form.tags = [...props.task.tags];    state.taskNumber = props.task.taskNumber;    return;  }  state.form.title = '';  state.form.description = '';  state.form.assigneeIds = [];  state.form.dueDate = null;  state.form.approvalStatus = '';  state.form.priority = '';  state.form.tags = [];  state.taskNumber = generateTaskNumber();};/** Обновляет из нового серверного снимка только поля без локальных правок. */const mergeRemoteTaskIntoForm = async (  incomingSnapshot = createTaskSyncSnapshot(props.task)): Promise<void> => {  const previousSnapshot = lastSyncedTaskSnapshot;  const nextSnapshot = incomingSnapshot;  if (    previousSnapshot?.updatedAt &&    nextSnapshot?.updatedAt &&    Date.parse(previousSnapshot.updatedAt) > Date.parse(nextSnapshot.updatedAt)  )    return;  // Новый снимок становится базой для сравнения со следующим WS-событием.  lastSyncedTaskSnapshot = nextSnapshot;  if (    !props.open ||    !previousSnapshot ||    !nextSnapshot ||    previousSnapshot.id !== nextSnapshot.id  ) {    return;  }  isHydratingDraft = true;  try {    // Равенство прежнему снимку означает, что пользователь поле не менял.    if (state.form.title === previousSnapshot.title) {      state.form.title = nextSnapshot.title;    }    if (state.form.description === previousSnapshot.description) {      state.form.description = nextSnapshot.description;    }    if (      areTaskSyncArraysEqual(        state.form.assigneeIds,        previousSnapshot.assigneeIds      )    ) {      state.form.assigneeIds = [...nextSnapshot.assigneeIds];    }    if (      normalizeTaskSyncDate(state.form.dueDate) === previousSnapshot.dueDate    ) {      state.form.dueDate = nextSnapshot.dueDate        ? new Date(nextSnapshot.dueDate)        : null;    }    if (state.form.approvalStatus === previousSnapshot.approvalStatus) {      state.form.approvalStatus = nextSnapshot.approvalStatus;    }    if (state.form.priority === previousSnapshot.priority) {      state.form.priority = nextSnapshot.priority;    }    if (areTaskSyncArraysEqual(state.form.tags, previousSnapshot.tags)) {      state.form.tags = [...nextSnapshot.tags];    }    if (state.taskNumber === previousSnapshot.taskNumber) {      state.taskNumber = nextSnapshot.taskNumber;    }    // Удалённое перемещение применяется, только если пользователь сам не выбирал колонку.    if (locationState.columnId === String(previousSnapshot.columnId || '')) {      locationState.columnId = String(nextSnapshot.columnId || '');    }    // Глубокий watcher формы должен увидеть флаг гидратации до автосохранения черновика.    await nextTick();  } finally {    isHydratingDraft = false;  }};/** Сравнивает поле формы с серверным значением, независимо от представления даты и порядка ID. */const serializeTaskField = (field: string, value: unknown): string => {  if (field === 'dueDate')    return JSON.stringify(normalizeTaskSyncDate(value as Date | null));  return JSON.stringify(    Array.isArray(value) ? [...value].map(String).sort() : value  );};/** Копирует изменяемое поле, чтобы продолжение ввода не изменяло отправленный запрос. */const cloneTaskField = (value: unknown): unknown => {  if (Array.isArray(value)) return [...value];  return value instanceof Date ? new Date(value) : value;};/** Выбирает только локальные отличия от последнего подтверждённого серверного снимка. */const getPendingTaskPatch = (): ITaskFormPatch => {  const baseline = lastSyncedTaskSnapshot;  if (!baseline || baseline.id !== props.task?.id) return {};  const patch: ITaskFormPatch = {};  for (const field of Object.keys(state.form) as (keyof typeof state.form)[]) {    if (      serializeTaskField(field, state.form[field]) !==      serializeTaskField(field, baseline[field])    ) {      patch[field] = cloneTaskField(state.form[field]) as never;    }  }  return patch;};/** Сохраняет все накопленные правки по очереди, включая введённые во время предыдущего запроса. */const flushChanges = async (): Promise<boolean> => {  if (autosaveTimer) clearTimeout(autosaveTimer);  autosaveTimer = null;  if (!props.task?.id) return true;  if (autosaveInFlight) return autosaveInFlight;  if (isHydratingDraft || isTextComposing.value || isTaskContentUploading.value)    return false;  const taskId = props.task.id;  let closeAfterMove = false;  let didSave = false;  /** Выполняет один устойчивый цикл сохранения для конкретной открытой задачи. */  const savePendingChanges = async (): Promise<boolean> => {    try {      while (props.task?.id === taskId) {        const patch = getPendingTaskPatch();        const fields = Object.keys(patch) as (keyof typeof state.form)[];        const { location, isIncompleteChange } = resolveLocation();        const shouldMove =          canChangeLocation.value &&          !isIncompleteChange &&          location.columnId !== lastSyncedTaskSnapshot?.columnId;        // Промежуточный выбор расположения не перемещает задачу и не мешает записи других полей.        if (!fields.length && !shouldMove) {          saveStatus.value = 'saved';          saveError.value = '';          if (didSave) await deleteTaskDraft(getDraftContext());          return true;        }        if (isTextComposing.value || isTaskContentUploading.value) return false;        if (patch.title !== undefined && !patch.title.trim())          throw new Error(            'Введите название задачи — изменения пока не сохранены'          );        saveStatus.value = 'saving';        if (fields.length) {          const result = await autosaveStore.updateTask(taskId, patch);          if (!result.ok || !result.data)            throw new Error(result.message || 'Не удалось сохранить изменения');          if (props.task?.id !== taskId) return true;          const response = createTaskSyncSnapshot(result.data);          const baseline = lastSyncedTaskSnapshot;          const latest =            baseline?.updatedAt &&            response?.updatedAt &&            Date.parse(baseline.updatedAt) > Date.parse(response.updatedAt)              ? baseline              : response;          if (latest) {            // Принятый сервером ввод больше не считается черновиком; более новый ввод сохраняется следующим запросом.            for (const field of fields) {              if (                serializeTaskField(field, state.form[field]) ===                serializeTaskField(field, patch[field])              ) {                state.form[field] = (                  field === 'dueDate' && latest[field]                    ? new Date(String(latest[field]))                    : cloneTaskField(latest[field])                ) as never;              }            }            await mergeRemoteTaskIntoForm(latest);          }          didSave = true;        }        if (shouldMove && props.task?.id === taskId) {          const result = await autosaveStore.relocateTask(            taskId,            location.columnId,            location.boardId          );          if (!result.ok) throw new Error(result.message);          if (lastSyncedTaskSnapshot)            lastSyncedTaskSnapshot.columnId = location.columnId;          emit('location-saved', taskId, location.columnId);          closeAfterMove =            location.boardId !== props.boardId ||            location.projectId !== props.projectId;          didSave = true;        }        await nextTick();      }      return true;    } catch (error) {      saveStatus.value = 'error';      const message =        error instanceof Error          ? error.message          : 'Не удалось сохранить изменения';      // Реальный отказ записи использует штатное уведомление без дополнительных элементов формы.      if (saveError.value !== message) showError(message);      saveError.value = message;      await persistDraftNow();      return false;    }  };  autosaveInFlight = savePendingChanges();  const result = await autosaveInFlight;  autosaveInFlight = null;  if (result && closeAfterMove) emit('unmount-close');  return result;};/** Объединяет набор текста в короткие порции, а дискретный выбор отправляет сразу. */const scheduleTaskAutosave = (): void => {  if (    !props.open ||    !props.task ||    isHydratingDraft ||    isTextComposing.value ||    isTaskContentUploading.value  )    return;  const patch = getPendingTaskPatch();  const { location, isIncompleteChange } = resolveLocation();  const shouldMove =    canChangeLocation.value &&    !isIncompleteChange &&    location.columnId !== lastSyncedTaskSnapshot?.columnId;  if (!Object.keys(patch).length && !shouldMove) return;  if (autosaveTimer) clearTimeout(autosaveTimer);  if (saveStatus.value !== 'saving') saveStatus.value = 'pending';  const textOnly =    Object.keys(patch).every(      field => field === 'title' || field === 'description'    ) && !shouldMove;  autosaveTimer = setTimeout(    () => {      void flushChanges();    },    textOnly ? 600 : 0  );};/** Завершение составного ввода запускает обычное сохранение целого пользовательского символа. */const handleCompositionEnd = (): void => {  isTextComposing.value = false;  scheduleTaskAutosave();};/** Уход из текстового поля сохраняет последние символы, не ожидая таймера. */const handleAutosaveBlur = (event: FocusEvent): void => {  const target = event.target;  // Выбор доски/колонки и редактор комментария не являются текстовыми полями задачи.  if (    target !== titleInputRef.value &&    !(      target instanceof HTMLElement &&      target.isContentEditable &&      target.closest('.task-modal__description')    )  )    return;  if (props.task && !isHydratingDraft && !isTextComposing.value)    void flushChanges();};/** Ссылка на вложение сохраняется только после завершения штатной загрузки файла. */const handleContentUploading = (uploading: boolean): void => {  isTaskContentUploading.value = uploading;  if (!uploading) scheduleTaskAutosave();};/** Сохраняет резервный черновик; существующая задача не получает копию просто от просмотра. */const persistDraftNow = async () => {  if (!props.open) {    return;  }  if (props.task && !Object.keys(getPendingTaskPatch()).length) return;  try {    await saveTaskDraft(getDraftContext(), {      title: state.form.title,      description: state.form.description,      assigneeIds: [...state.form.assigneeIds],      dueDate: state.form.dueDate,      approvalStatus: state.form.approvalStatus,      priority: state.form.priority,      tags: [...state.form.tags],      taskNumber: state.taskNumber    });  } catch {    // draft autosave is best-effort  }};const scheduleDraftSave = () => {  if (!props.open || isHydratingDraft) {    return;  }  scheduleTaskAutosave();  if (draftSaveTimer) {    clearTimeout(draftSaveTimer);  }  draftSaveTimer = setTimeout(() => {    void persistDraftNow();  }, DRAFT_SAVE_DEBOUNCE_MS);};watch(  () => ({    title: state.form.title,    description: state.form.description,    assigneeIds: state.form.assigneeIds,    dueDate: state.form.dueDate,    approvalStatus: state.form.approvalStatus,    priority: state.form.priority,    tags: state.form.tags,    taskNumber: state.taskNumber,    open: props.open  }),  () => {    scheduleDraftSave();  },  { deep: true });watch(  () => [    props.open,    props.task?.id,    props.task ? null : props.projectId,    props.task ? null : props.boardId,    props.task ? null : props.columnId,    props.task ? null : props.draftParentTaskId  ],  async ([isOpen], _previous, onCleanup) => {    let cancelled = false;    onCleanup(() => {      cancelled = true;    });    if (!isOpen) {      // Закрытая форма при следующем открытии начинает с последнего серверного снимка.      lastSyncedTaskSnapshot = createTaskSyncSnapshot(props.task);      return;    }    isHydratingDraft = true;    if (autosaveTimer) clearTimeout(autosaveTimer);    autosaveTimer = null;    saveStatus.value = 'saved';    saveError.value = '';    // Каждое открытие начинает отслеживание пользовательских правок заново.    isDescriptionChangedByUser = false;    lastSyncedTaskSnapshot = createTaskSyncSnapshot(props.task);    applyBaseFormState();    void hydrateLocation();    try {      // У существующей задачи источником формы остаётся серверный снимок.      // Локальное восстановление, как прежде, применяется только к новой задаче.      const draft = props.task ? null : await loadTaskDraft(getDraftContext());      if (cancelled) return;      if (draft) {        state.form.title = draft.title;        state.form.description = draft.description;        state.form.assigneeIds = [...draft.assigneeIds];        state.form.dueDate = draft.dueDate ? new Date(draft.dueDate) : null;        state.form.approvalStatus = draft.approvalStatus;        state.form.priority = draft.priority;        state.form.tags = [...draft.tags];        state.taskNumber = draft.taskNumber;      }    } catch {      // ignore draft restore errors    } finally {      if (!cancelled) {        await nextTick();        isHydratingDraft = false;        await focusCreateTaskTitle();      }    }  },  { immediate: true });watch(  () => props.task,  () => {    // Deep-наблюдение охватывает как новый объект ответа, так и обновление на месте.    void mergeRemoteTaskIntoForm();  },  { deep: true });/** Escape закрывает задачу сразу; защита UI-kit от повторного клика остаётся для мыши. */const handleTaskEscape = (event: KeyboardEvent): void => {  if (event.key !== 'Escape' || event.defaultPrevented || event.isComposing)    return;  event.preventDefault();  event.stopPropagation();  void handleCancel();};const handleCancel = async () => {  if (!props.open || props.isSaving || isClosing.value) {    return;  }  if (props.task) {    isClosing.value = true;    try {      if (await flushChanges()) emit('unmount-close');    } finally {      isClosing.value = false;    }    return;  }  if (draftSaveTimer) {    clearTimeout(draftSaveTimer);    draftSaveTimer = null;  }  await persistDraftNow();  emit('unmount-close');};const copyTaskLink = async () => {  if (!props.task?.id) {    showError('Ссылка доступна только для сохраненной задачи');    return;  }  const url = new URL(window.location.href);  url.searchParams.set('task', String(props.task.id));  try {    const tempElement = document.createElement('textarea');    tempElement.value = url.toString();    const openDialogs = document.querySelectorAll('dialog[open]');    const lastDialog = openDialogs.length      ? openDialogs[openDialogs.length - 1]      : null;    if (lastDialog) {      lastDialog.append(tempElement);    } else {      document.body.append(tempElement);    }    tempElement.select();    tempElement.setSelectionRange(0, 99999);    document.execCommand('copy');    tempElement.remove();    showSuccess('Ссылка на задачу скопирована');  } catch {    showError('Не удалось скопировать ссылку');  }};/** Передаёт форму родителю только один раз за цикл сохранения. */const handleSave = (): void => {  if (props.task) {    void flushChanges();    return;  }  if (isTaskContentUploading.value) {    showWarning('Дождитесь завершения загрузки файла');    return;  }  if (props.isSaving || !state.form.title.trim()) return;  if (draftSaveTimer) {    clearTimeout(draftSaveTimer);    draftSaveTimer = null;  }  const { location, isIncompleteChange } = resolveLocation(true);  emit('unmount-save', {    title: state.form.title,    description: state.form.description,    descriptionChanged: isDescriptionChangedByUser,    columnId: props.columnId,    parentTaskId: props.draftParentTaskId ?? props.task?.parentTaskId ?? null,    assigneeIds: state.form.assigneeIds,    priority: state.form.priority,    tags: state.form.tags,    dueDate: state.form.dueDate,    approvalStatus: state.form.approvalStatus,    taskNumber: state.taskNumber,    location,    locationFallbackUsed: isIncompleteChange  });};const handleSaveShortcut = (event: KeyboardEvent): void => {  const isSaveShortcut =    (event.ctrlKey || event.metaKey) &&    !event.altKey &&    !event.shiftKey &&    event.code === 'KeyS';  if (!props.open || !isSaveShortcut) {    return;  }  event.preventDefault();  event.stopPropagation();  if (event.repeat || event.isComposing) {    return;  }  handleSave();};const handleAddSubtask = async () => {  if (!canCreateSubtasks.value || !props.task?.id) return;  if (!(await flushChanges())) return;  // Закрываем текущий модал и просим ProjectPage открыть новый с parentTaskId  emit('create-subtask', props.task.id);};watch(  () => [    locationState.projectId,    locationState.boardId,    locationState.columnId  ],  scheduleTaskAutosave);/** Предотвращает закрытие вкладки с ещё не подтверждённым текстом; обычное закрытие карточки ждёт flushChanges. */const handleUnsavedPageExit = (event: BeforeUnloadEvent): void => {  if (    !props.open ||    !props.task ||    (!autosaveInFlight && !Object.keys(getPendingTaskPatch()).length)  )    return;  void persistDraftNow();  event.preventDefault();  event.returnValue = '';};window.addEventListener('beforeunload', handleUnsavedPageExit);onBeforeUnmount(() => {  if (autosaveTimer) clearTimeout(autosaveTimer);  if (draftSaveTimer) clearTimeout(draftSaveTimer);  window.removeEventListener('beforeunload', handleUnsavedPageExit);  void persistDraftNow();});defineExpose({ flushChanges });watch(  () => props.open,  async isOpen => {    if (isOpen) {      return;    }    if (draftSaveTimer) {      clearTimeout(draftSaveTimer);      draftSaveTimer = null;    }    if (      !props.task &&      !state.form.title.trim() &&      !state.form.description.trim()    ) {      try {        await deleteTaskDraft(getDraftContext());      } catch {        // ignore cleanup errors      }    }  });
</script>
<style scoped>
.task-modal {
  --task-modal-main-content-width: 750px;
  --task-modal-expanded-comments-width: clamp(420px, calc(35vw - 30px), 570px);
} /* === Ширина модала (как у доски) === */
.task-modal :deep(.modal-yui-kit__modal-content) {
  width: min(calc(var(--task-modal-main-content-width) + 30px + 30px), 100vw);
} /* === Расширенный модал === */
.task-modal.task-modal--expanded :deep(.modal-yui-kit__modal-content) {
  width: min(
    calc(
      var(--task-modal-main-content-width) + 20px +
        var(--task-modal-expanded-comments-width) + 30px + 30px
    ),
    100vw
  );
} /* === Body === */
.task-modal__body {
  display: flex;
  flex-direction: column;
  height: 100%;
} /* === Columns wrapper === */
.task-modal__columns {
  display: flex;
  flex-direction: column;
  flex: 1;
  overflow: hidden;
}
.task-modal__columns--expanded {
  flex-direction: row;
  margin-top: 20px;
}
.task-modal__left {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow-y: auto;
  overflow-x: hidden;
  min-width: 0;
}
.task-modal__columns--expanded .task-modal__left {
  box-sizing: border-box;
  flex: 0 1 calc(var(--task-modal-main-content-width) + 20px);
  padding-right: 20px;
} /* В expanded убираем нижний border у описания */
.task-modal__columns--expanded .task-modal__description {
  border-bottom: none;
}
.task-modal__right {
  box-sizing: border-box;
  width: auto;
  flex: 0 1 var(--task-modal-expanded-comments-width);
  display: flex;
  flex-direction: column;
  border-left: 1px solid var(--border-table);
  padding-left: 20px;
  padding-top: 20px;
  overflow-y: auto;
  overflow-x: hidden;
  min-width: 0;
} /* === Шапка === */
.task-modal__header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 15px;
}
.task-modal__divider {
  border: none;
  border-top: 1px solid var(--border-table);
  margin: 0;
}
.task-modal__number-text {
  font-size: 14px;
  color: var(--text-secondary);
}
.task-modal__header-actions {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-left: auto;
}
.task-modal__header-action {
  width: 42px;
  min-height: 40px;
  background: none;
  border: none;
  cursor: pointer;
  padding: 4px;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.15s;
}
.task-modal__parent-filter :deep(.filter__options) {
  box-sizing: border-box;
  width: min(360px, calc(100vw - 32px));
  max-width: calc(100vw - 32px);
}
.task-modal__expand-btn {
  width: 42px;
  min-height: 40px;
  background: none;
  border: none;
  cursor: pointer;
  padding: 4px;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.15s;
} /* === Номер родительской задачи (inline) === */
.task-modal__parent-number {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-brand, #407bff);
  cursor: pointer;
  transition: opacity 0.15s;
}
.task-modal__parent-number:hover {
  opacity: 0.7;
}
.task-modal__number-separator {
  font-size: 14px;
  color: var(--text-disabled);
  margin: 0;
} /* === Секции === */
.task-modal__section {
  padding: 16px 0;
}
.task-modal__attributes {
  padding-top: 20px;
  border-bottom: 1px solid var(--border-table);
}
.task-modal__description {
  border-bottom: 1px solid var(--border-table);
  flex: 1;
  min-height: 180px;
  position: relative;
  z-index: 2;
}
.task-modal__comments-section {
  padding-top: 16px;
  position: relative;
  z-index: 1;
  min-width: 0;
  overflow-x: hidden;
}
.task-modal__comments-target {
  display: contents;
} /* В обычном режиме список растёт по контенту и прокручивается вместе с левой колонкой. */
.task-modal__comments-section :deep(.comments-container) {
  height: auto;
}
.task-modal__comments-section :deep(.center_block),
.task-modal__right :deep(.center_block) {
  height: auto;
  padding-bottom: 0;
} /* В широком режиме комментарии занимают доступную высоту правой колонки. */
.task-modal__right :deep(.comments-container) {
  height: 100%;
  min-height: 0;
} /* === Title input === */
.task-modal__title-input {
  width: 100%;
  border: none;
  outline: none;
  font-size: 20px;
  font-weight: 400;
  color: var(--text-primary);
  padding: 0;
  margin-bottom: 12px;
  background: transparent;
  box-sizing: border-box;
}
.task-modal__title-input::placeholder {
  color: var(--text-disabled);
} /* === Атрибуты === */
.task-modal__attr-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.task-modal__attr-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  min-height: 32px;
}
.task-modal__attr-label {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  font-weight: bold;
  color: var(--text-secondary);
}
.task-modal__attr-value {
  background: none;
  border: 1px solid var(--border-table, #e8e8e8);
  border-radius: 5px;
  padding: 4px 12px;
  font-size: 13px;
  cursor: pointer;
  transition:
    background 0.15s,
    border-color 0.15s;
}
.task-modal__attr-value--empty {
  color: var(--text-secondary);
}
.task-modal__attr-value:hover {
  background: var(--table-surface-hover, #f2f7ff);
  border-color: var(--text-brand);
} /* === Дата === */
.task-modal__attr-date {
  display: flex;
  align-items: center;
  gap: 6px;
}
.task-modal__attr-date-text {
  font-size: 13px;
  color: var(--text-disabled);
  letter-spacing: 1px;
} /* === Общий компактный фильтр для атрибутов === */
.task-modal__compact-filter {
  --filter-padding: 7px 10px;
  --board-user-filter-options-left: auto;
  --board-user-filter-options-right: 0;
  margin-left: auto;
  width: fit-content;
}
.task-modal__compact-filter :deep(.select-list-yui-kit) {
  --width: fit-content;
  position: relative;
}
.task-modal__compact-filter :deep(.filter__header) {
  height: 34px;
  border: 1px solid var(--border-table);
  border-radius: 10px;
}
.task-modal__compact-filter :deep(.filter__header-title:empty) {
  display: none;
}
.task-modal__compact-filter :deep(.filter__header:hover) {
  background: var(--table-surface-hover, #f2f7ff);
  border-color: transparent;
}
.task-modal__compact-filter
  :deep(.filter__options-badge.default-yui-kit span.badges-text) {
  color: var(--text-secondary);
  background-color: var(--surface-input-secondary);
}
.task-modal__compact-filter :deep(.filter__values) {
  right: 0;
  left: auto;
} /* === Фильтр утверждения (YFilterTag компактный) === */
.task-modal__approval-tag {
  margin-left: auto;
  width: fit-content;
}
.task-modal__approval-tag :deep(.filter-yui-kit__wrapper) {
  height: 34px;
  padding: 7px 10px;
  border: 1px solid var(--border-table);
  border-radius: 10px;
  gap: 5px;
}
.task-modal__approval-tag :deep(.filter-yui-kit__wrapper:hover) {
  background: var(--table-surface-hover, #f2f7ff);
}
.task-modal__approval-tag :deep(.filter-yui-kit__select-wrapper) {
  right: 0;
  left: auto;
  min-width: 120px;
  width: auto;
} /* Скрываем дивидер когда ничего не выбрано */
.task-modal__approval-tag
  :deep(
    .filter-yui-kit__select-list.selected-yui-kit:not(
        :has(.green-yui-kit, .red-yui-kit)
      )
      + .filter-yui-kit__select__divider
  ) {
  display: none;
} /* Скрываем иконку фильтра */
.task-modal__approval-tag :deep(.filter-yui-kit__wrapper > .icon-yui-kit) {
  display: none;
} /* Скрываем badge «Все» (класс default-yui-kit) */
.task-modal__approval-tag :deep(.base-yui-kit.default-yui-kit) {
  display: none;
} /* Когда тег выбран — скрываем title «Не выбрано» */
.task-modal__approval-tag
  :deep(.filter-yui-kit__wrapper:has(.green-yui-kit, .red-yui-kit) > span) {
  display: none;
} /* Стиль span «Не выбрано» — точно как badge default-yui-kit */
.task-modal__approval-tag :deep(.filter-yui-kit__wrapper > span) {
  font-size: 12px;
  font-weight: 700;
  color: var(--text-secondary);
  background-color: var(--surface-input-secondary);
  padding: 2px 6px 3px 6px;
  border-radius: 5px;
  line-height: normal;
} /* === Дата выполнения (компактный) === */
.task-modal__due-date {
  margin-left: auto;
  width: fit-content;
}
.task-modal__due-date :deep(.date-picker-yui-kit__header-btn) {
  --header-padding: 7px 10px;
  --border: var(--border-table);
  padding-left: 10px;
  height: 34px;
  box-sizing: border-box;
}
.task-modal__due-date
  :deep(.date-picker-yui-kit__header-btn > .icon-yui-kit:first-child) {
  display: none;
}
.task-modal__due-date :deep(.date-picker-yui-kit__header-btn:hover) {
  background: var(--table-surface-hover, #f2f7ff);
}
.task-modal__due-date :deep(.date-picker-yui-kit__wrapper) {
  position: relative;
  z-index: 100;
}
.task-modal__due-date :deep(.date-picker-close-yui-kit) {
  padding: 0;
  min-height: auto;
  min-width: auto;
} /* === Нижние кнопки === */
.task-modal__bottom-buttons {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
}
.task-modal :deep(.modal-right__bottom) {
  z-index: 1000;
  flex: 0 0 auto;
  isolation: isolate;
  background-color: var(--surface-overlay, #fff);
} /* === Подзадачи === */
.task-modal__subtasks {
  padding-top: 16px;
  border-bottom: 1px solid var(--border-table);
}
.task-modal__subtasks-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
}
.task-modal__subtasks-title-group {
  display: flex;
  align-items: center;
  gap: 8px;
}
.task-modal__subtasks-title {
  font-size: 14px;
  font-weight: bold;
  color: var(--text-secondary);
}
.task-modal__subtasks-count {
  font-size: 14px;
  font-weight: bold;
  color: var(--text-secondary);
}
.task-modal__subtasks-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 8px;
}
.task-modal__subtasks-group,
.task-modal__subtasks-group-list {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 2px;
}
.task-modal__subtasks-group-header {
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 2px 8px 4px;
}
.task-modal__subtasks-group-title,
.task-modal__subtasks-group-count {
  color: var(--text-secondary);
  font-size: 12px;
  font-weight: 600;
  line-height: 16px;
}
.task-modal__subtasks-group-count {
  color: var(--text-disabled);
}
.task-modal__subtask-row {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 8px;
  border-radius: 6px;
  transition: background 0.12s;
}
.task-modal__subtask-row:hover {
  background: var(--table-surface-hover, #f2f7ff);
}
.task-modal__subtask-info {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 1;
  min-width: 0;
  cursor: pointer;
}
.task-modal__subtask-number {
  font-size: 12px;
  font-weight: 600;
  color: var(--text-secondary, var(--text-secondary));
  flex-shrink: 0;
}
.task-modal__subtask-name {
  font-size: 13px;
  color: var(--text-primary, #333);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  transition: color 0.12s;
}
.task-modal__subtask-controls {
  display: flex;
  align-items: center;
  gap: 4px;
  flex-shrink: 0;
  max-width: 50%;
}
.task-modal__subtask-assignees {
  flex: 0 0 auto;
}
.task-modal__subtask-column-badge {
  flex: 0 0 auto;
  max-width: 140px;
}
.task-modal__subtask-column-badge :deep(.badges-text) {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.task-modal__subtask-ctrl {
  display: flex;
  align-items: center;
} /* === Приоритет (компакт, как в TaskCard) === */
.task-modal__subtask-ctrl :deep(.priority-select__trigger) {
  height: 20px;
  min-width: 20px;
  padding: 0 4px;
  border-radius: 5px;
  background: var(--surface-overlay, #f8f9fd);
  border: none;
  gap: 2px;
  align-items: center;
  overflow: visible;
}
.task-modal__subtask-ctrl
  :deep(.priority-select__trigger .priority-select__badge) {
  display: none;
}
.task-modal__subtask-ctrl
  :deep(.priority-select__trigger .priority-select__clear) {
  display: none;
}
.task-modal__subtask-ctrl :deep(.priority-select__placeholder) {
  font-size: 13px;
  font-weight: 400;
  padding: 0 2px;
  background: none;
  color: var(--text-disabled);
  line-height: 20px;
} /* === Теги (компакт, как в TaskCard) === */
.task-modal__subtask-ctrl :deep(.tags-select__trigger) {
  height: 20px;
  padding: 0 4px;
  border-radius: 5px;
  background: var(--surface-overlay, #f8f9fd);
  border: none;
  gap: 3px;
  min-height: auto;
}
.task-modal__subtask-ctrl :deep(.tags-select__trigger > .tags-select__badge) {
  padding: 2px 6px 3px;
  font-size: 12px;
  font-weight: 700;
  border-radius: 5px;
}
.task-modal__subtask-ctrl :deep(.tags-select__trigger .tags-select__count) {
  font-size: 12px;
}
.task-modal__subtask-ctrl :deep(.tags-select__clear) {
  display: none;
}
.task-modal__subtask-ctrl :deep(.tags-select__placeholder) {
  font-size: 10px;
  padding: 0;
  background: none;
  color: var(--text-secondary);
} /* === Дата (компакт, как в TaskCard) === */
.task-modal__subtask-ctrl :deep(.date-picker-yui-kit__header-btn) {
  height: 20px;
  padding: 0 6px;
  border-radius: 5px;
  font-size: 11px;
  gap: 4px;
  border: 0.5px solid var(--border-table);
  background: transparent;
  color: var(--text-secondary);
}
.task-modal__subtask-ctrl :deep(.date-picker-yui-kit__header-btn:hover) {
  background: var(--table-surface-hover, #f5f5f5);
}
.task-modal__subtask-ctrl
  :deep(.date-picker-yui-kit__header-btn .icon-yui-kit) {
  width: 12px;
  height: 12px;
}
.task-modal__subtask-ctrl :deep(.date-picker-close-yui-kit) {
  display: none;
}
.task-modal__subtask-ctrl :deep(.date-picker-yui-kit__header-btn__dash) {
  font-size: 11px;
} /* Календарь попап — не выходит за правый край */
.task-modal__subtask-ctrl :deep(.popover-content) {
  right: 0 !important;
  left: auto !important;
  z-index: 9999;
} /* Аватарки исполнителей */
.task-modal__subtask-avatars {
  display: flex;
  align-items: center;
  gap: -4px;
}
.task-modal__subtask-avatar {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: var(--surface-overlay, #d6e4ff);
  color: var(--text-brand, #407bff);
  font-size: 9px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1.5px solid var(--surface-overlay, #fff);
  margin-left: -4px;
}
.task-modal__subtask-avatar:first-child {
  margin-left: 0;
}
.task-modal__subtask-avatar-more {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: var(--background-light-color, #f0f0f5);
  color: var(--text-secondary, var(--text-secondary));
  font-size: 9px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1.5px solid var(--surface-overlay, #fff);
  margin-left: -4px;
}
.task-modal__add-subtask-btn {
  transform: scale(0.75);
  transform-origin: right center;
}
</style>
<!-- Unscoped: разрешаем overflow для дропдаунов подзадач внутри модала -->
<style>
.theme-dark .task-modal__subtask-number {
  color: var(--text-primary, #fff);
}
.theme-dark .task-modal__subtask-ctrl .date-picker-yui-kit__header-btn,
.theme-dark .task-modal__subtask-ctrl .date-picker-yui-kit__header-btn:hover {
  border-color: transparent;
  background: var(--surface-overlay, #373d51);
} /* YCalendar переносит popover прямо в dialog и рассчитывает координаты окна. */
.task-modal > .popover-content {
  position: fixed !important;
  max-inline-size: calc(100dvw - 20px);
  z-index: 9999 !important;
} /* Подзадача с открытым дропдауном — поднять z-index */
.task-modal__subtask-row {
  position: relative;
}
.task-modal__subtask-row:has(.priority-select__dropdown),
.task-modal__subtask-row:has(.tags-select__dropdown),
.task-modal__subtask-row:has(.popover-content.popover-show) {
  z-index: 200;
}
.task-modal__description:has(.content-editor-slash-menu),
.task-modal__description:has(.formatting-toolbar),
.task-modal__description:has(.tiptap-editor__table-toolbar) {
  z-index: 300;
} /* Снимаем overflow со ВСЕЙ цепочки контейнеров когда дропдаун открыт */
.task-modal .modal-yui-kit__modal-content:has(.priority-select__dropdown),
.task-modal .modal-yui-kit__modal-content:has(.tags-select__dropdown),
.task-modal .modal-yui-kit__modal-content:has(.popover-content.popover-show),
.task-modal .modal-yui-kit__modal-content:has(.content-editor-slash-menu) {
  overflow: visible !important;
}
.task-modal .modal-right__content:has(.priority-select__dropdown),
.task-modal .modal-right__content:has(.tags-select__dropdown),
.task-modal .modal-right__content:has(.popover-content.popover-show),
.task-modal .modal-right__content:has(.content-editor-slash-menu) {
  overflow: visible !important;
}
.task-modal .modal-right__main:has(.priority-select__dropdown),
.task-modal .modal-right__main:has(.tags-select__dropdown),
.task-modal .modal-right__main:has(.popover-content.popover-show),
.task-modal .modal-right__main:has(.content-editor-slash-menu) {
  overflow: visible !important;
}
.task-modal__body:has(.priority-select__dropdown),
.task-modal__body:has(.tags-select__dropdown),
.task-modal__body:has(.popover-content.popover-show),
.task-modal__body:has(.content-editor-slash-menu) {
  overflow: visible !important;
}
.task-modal__columns:has(.priority-select__dropdown),
.task-modal__columns:has(.tags-select__dropdown),
.task-modal__columns:has(.popover-content.popover-show),
.task-modal__columns:has(.content-editor-slash-menu) {
  overflow: visible !important;
}
.task-modal__left:has(.priority-select__dropdown),
.task-modal__left:has(.tags-select__dropdown),
.task-modal__left:has(.popover-content.popover-show),
.task-modal__left:has(.content-editor-slash-menu) {
  overflow: visible !important;
}
.task-modal__subtasks:has(.priority-select__dropdown),
.task-modal__subtasks:has(.tags-select__dropdown),
.task-modal__subtasks:has(.popover-content.popover-show) {
  overflow: visible !important;
} /* Дропдаун с высоким z-index */
.task-modal__subtask-ctrl .priority-select__dropdown,
.task-modal__subtask-ctrl .tags-select__dropdown {
  z-index: 9999 !important;
}
.task-modal__subtask-ctrl .popover-content {
  z-index: 9999 !important;
} /* Дропдаун — position absolute, привязка к правому краю */
.task-modal__subtask-ctrl .priority-select__dropdown {
  position: absolute !important;
  top: 100% !important;
  right: 0 !important;
  left: auto !important;
  min-width: 180px;
}
.task-modal__subtask-ctrl .tags-select__dropdown {
  position: absolute !important;
  top: 100% !important;
  right: 0 !important;
  left: auto !important;
  min-width: 200px;
}
</style>
