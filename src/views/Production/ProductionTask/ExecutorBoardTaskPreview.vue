<template>
  <ModalTask
    data-testid="ExecutorBoardTaskPreview"
    open
    read-only
    show-open-on-board
    :board-id="context?.boardId"
    :column-id="props.task.columnId"
    :prefix="props.task.projectPrefix"
    :project-id="props.task.projectId"
    :read-only-context="location"
    :tag-options="tags"
    :task="task"
    :task-attribute-definitions="context?.taskAttributeDefinitions ?? []"
    :users="users"
    @unmount-close="emit('close')"
  />
</template>

<script setup lang="ts">
import { computed } from 'vue';
import ModalTask from '@/views/TaskBoard/ModalTask.vue';
import type { IModalTaskProps } from '@/views/TaskBoard/ModalTask.vue';
import type { IBoardUserOption } from '@/stores/task-board-projects';
import type { TagOption } from '@/views/TaskBoard/TaskTagsSelect.vue';
import type { ITaskReadOnlyContext } from '@/views/TaskBoard/interface/task-modal';
import type {
  IExecutorBoardTaskPreviewEmit,
  IExecutorBoardTaskPreviewProps
} from './interface/executor-board-tasks';

const props = defineProps<IExecutorBoardTaskPreviewProps>();
const emit = defineEmits<IExecutorBoardTaskPreviewEmit>();
const context = computed(() => props.task.displayContext);

/** Передаёт штатной форме только значения выбранной задачи, без действий сохранения. */
const task = computed<IModalTaskProps['task']>(() => ({
  ...props.task,
  taskNumber: props.task.taskNumber ?? props.task.id,
  description: props.task.description ?? '',
  assigneeIds: props.task.assignees.map(assignment =>
    String(assignment.userId)
  ),
  controllerIds: (props.task.controllerIds ?? [props.task.createdById])
    .filter(id => id !== undefined)
    .map(String),
  responsibleIds: (props.task.responsibleIds ?? []).map(String),
  priority: props.task.priority ?? '',
  approvalStatus: props.task.approvalStatus ?? '',
  customAttributeValues: props.task.customAttributeValues ?? {},
  startDate: props.task.startDate ? new Date(props.task.startDate) : null,
  dueDate: props.task.dueDate ? new Date(props.task.dueDate) : null,
  columnId: props.task.columnId ?? null,
  tags: (props.task.tags ?? []).map(tag => String(tag.projectTagId))
}));

/** Сохраняет привычные подписи участников, не запрашивая весь каталог пользователей. */
const users = computed<IBoardUserOption[]>(() =>
  (context.value?.users ?? []).map(user => ({
    key: String(user.id),
    value: user.login,
    hint: user.initial,
    fullName: user.initial,
    serviceNumber: '',
    image: user.image
  }))
);

/** Привычные цветные метки берутся из самой карточки. */
const tags = computed<TagOption[]>(() =>
  (props.task.tags ?? []).map(({ projectTag }) => ({
    value: String(projectTag.id),
    label: projectTag.label,
    color: projectTag.color,
    bg: '#E8EEFF'
  }))
);

/** Подставляет только текущее расположение, без чтения чужих досок и колонок. */
const location = computed<ITaskReadOnlyContext | undefined>(() =>
  context.value
    ? {
        project: {
          key: String(props.task.projectId),
          value: context.value.projectTitle
        },
        board: {
          key: String(context.value.boardId),
          value: context.value.boardTitle
        },
        column: {
          key: String(props.task.columnId),
          value: context.value.columnTitle
        },
        parentTask: context.value.parentTask
      }
    : undefined
);
</script>
