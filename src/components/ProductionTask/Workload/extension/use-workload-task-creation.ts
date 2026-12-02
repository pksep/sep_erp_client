import { computed, nextTick, ref } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { usePermissionsStore } from '@/stores/permissions';
import { useTaskBoardStore } from '@/stores/task-board';
import { PROJECTS_PERMISSIONS } from '@/utils/permissions/permission-policies';
import { useBoardNotifications } from '@/views/TaskBoard/composables/useBoardNotifications';
import { deleteTaskDraft } from '@/views/TaskBoard/composables/useTaskDrafts';
import { getGanttSelfUser } from '@/views/TaskBoard/utils/projects-gantt';
import type { ITaskSavePayload } from '@/views/TaskBoard/ModalTask.vue';
import type { IWorkloadResource, IWorkloadTaskLocation } from '../interface';
import type { IWorkloadTaskCreation } from '../interface/workload-task-creation';
import {
  readWorkloadTaskLocation,
  rememberWorkloadTaskLocation
} from './workload-task-location-storage';

/** Переиспользует штатное создание задачи для обеих таблиц загрузки. */
export default function useWorkloadTaskCreation(
  refreshWorkload: () => void | Promise<void>
): IWorkloadTaskCreation {
  const taskBoardStore = useTaskBoardStore();
  const authStore = useAuthStore();
  const permissionsStore = usePermissionsStore();
  const { showError, showSuccess, showWarning } = useBoardNotifications();
  const hasOpenedTaskModal = ref(false);
  const isTaskModalOpen = ref(false);
  const isTaskModalOpening = ref(false);
  const isTaskSaving = ref(false);
  const initialTaskLocation = ref<IWorkloadTaskLocation | null>(null);
  const initialAssigneeIds = ref<string[]>([]);
  const taskExecuterId = ref<number | null>(null);

  /** Загружает пользователей Board и открывает штатную форму создания задачи. */
  const openTaskModal = async (executer: IWorkloadResource): Promise<void> => {
    // Повторный клик во время загрузки не запускает второй запрос.
    if (
      isTaskModalOpening.value ||
      isTaskModalOpen.value ||
      !permissionsStore.canRequirement(PROJECTS_PERMISSIONS.create)
    )
      return;

    isTaskModalOpening.value = true;
    const userId = authStore.getAuth?.id;

    try {
      const result = await taskBoardStore.loadUsers();
      // Поздний ответ прежней сессии не открывает окно для другого аккаунта.
      if (authStore.getAuth?.id !== userId) return;

      if (!result.ok) {
        showError(result.message);
        return;
      }

      // Сопоставляем по табелю без подстановки чужого пользователя с совпавшим ID.
      const assignee = getGanttSelfUser(
        result.data ?? taskBoardStore.usersOptions,
        executer.tabel
      );
      initialAssigneeIds.value = assignee ? [assignee.key] : [];
      if (!assignee) {
        showWarning(
          'Не удалось определить исполнителя и его проекты. Проверьте табельный номер сотрудника.'
        );
      }

      // Запоминаем контекст строки отдельно от ID пользователя программы и Board ID.
      taskExecuterId.value = executer.id;
      // Читаем при каждом открытии, в том числе после обновления страницы.
      initialTaskLocation.value = readWorkloadTaskLocation(executer.id);
      // Окно само загружает проекты, доски и колонки выбранного расположения.
      hasOpenedTaskModal.value = true;
      isTaskModalOpen.value = true;
    } finally {
      isTaskModalOpening.value = false;
    }
  };

  /** Закрывает форму, сохраняя её штатное восстановление черновика. */
  const closeTaskModal = (): void => {
    // Сохранение нельзя прерывать повторным закрытием.
    if (isTaskSaving.value) return;

    isTaskModalOpen.value = false;
  };

  /** Создаёт задачу через тот же store action, который использует страница проекта. */
  const createTask = async (payload: ITaskSavePayload): Promise<void> => {
    // Права и защита от повторного сохранения действуют и для событий компонента.
    if (
      isTaskSaving.value ||
      !permissionsStore.canRequirement(PROJECTS_PERMISSIONS.create)
    )
      return;

    const { projectId, boardId, columnId } = payload.location;
    if (!projectId || !boardId || !columnId) {
      showError('Выберите проект, доску и колонку задачи');
      return;
    }

    isTaskSaving.value = true;
    // Фиксируем исполнителя строки до асинхронного создания задачи.
    const executerId = taskExecuterId.value;

    try {
      const result = await taskBoardStore.createTask(columnId, {
        title: payload.title,
        description: payload.description,
        linkedEntity: payload.linkedEntity,
        controllerIds: payload.controllerIds,
        responsibleIds: payload.responsibleIds,
        timeNormMinutes: payload.timeNormMinutes,
        assigneeIds: payload.assigneeIds,
        priority: payload.priority,
        approvalStatus: payload.approvalStatus,
        dueDate: payload.dueDate,
        startDate: payload.startDate,
        customAttributeValues: payload.customAttributeValues,
        tags: payload.tags
      });
      if (!result.ok) {
        showError(result.message);
        return;
      }

      // Запоминаем только подтверждённый сервером выбор, не отменённую форму.
      rememberWorkloadTaskLocation(executerId, {
        projectId,
        boardId,
        columnId
      });
      isTaskModalOpen.value = false;
      // Закрытая форма больше не записывает черновик после его удаления.
      await nextTick();
      await deleteTaskDraft({
        projectId: 0,
        columnId: null,
        modalKind: 'task'
      }).catch((): void => {
        // Ошибка локального хранилища не отменяет уже созданную на сервере задачу.
      });
      showSuccess('Задача создана');
      // Новая норма и проект становятся видны без перезагрузки страницы.
      await refreshWorkload();
    } finally {
      isTaskSaving.value = false;
    }
  };

  const taskUsers = computed(() => taskBoardStore.usersOptions);

  return {
    hasOpenedTaskModal,
    isTaskModalOpen,
    isTaskSaving,
    initialTaskLocation,
    initialAssigneeIds,
    taskUsers,
    openTaskModal,
    closeTaskModal,
    createTask
  };
}
