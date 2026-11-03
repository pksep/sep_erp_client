<template>
  <BasePage
    class="projects-root"
    data-testid="ProjectsPage"
    data-tour-id="ProjectsPage-Main"
    @unmount-support="startThisTour"
  >
    <template #title> {{ $tt('leftMenu.projects') }} </template>

    <template #default>
      <YSwitch
        class="projects-view-switch"
        data-testid="ProjectsPage-ViewSwitch"
        theme="contrast"
        :default-value="activeView"
        :items="['Основной вид', 'Диаграмма']"
        @change="handleViewChange"
      />
      <Loader
        v-if="state.isProjectsLoading"
        data-testid="ProjectsPage-Loader"
      />
      <ProjectsGantt
        v-else-if="activeView === 'Диаграмма'"
        :projects="projects"
      />
      <div v-else class="projects-main-layout">
        <div class="projects-page" data-testid="ProjectsPage-Main">
          <div
            v-for="group in projectSectionGroups"
            :key="group.id"
            :class="
              group.id === 'favorites'
                ? 'projects-page__favorites'
                : 'projects-page__sections'
            "
          >
            <component
              :is="section.id === 'Favorites' ? 'section' : 'YAccordion'"
              v-for="section in group.sections"
              :key="section.id"
              class="projects-section"
              :aria-label="
                section.id === 'Favorites' ? section.title : undefined
              "
              :class="{
                'projects-section--favorites': section.id === 'Favorites'
              }"
              :data-testid="`ProjectsPage-${section.id}`"
              :open="
                section.id === 'Favorites'
                  ? undefined
                  : sectionPreferences.isOpen(section.id)
              "
              @toggle="
                section.id !== 'Favorites' &&
                  sectionPreferences.remember(section.id, $event)
              "
            >
              <template #summary>
                <span class="projects-section__title">{{ section.title }}</span>
              </template>
              <div class="projects-section__body">
                <div
                  class="projects-grid"
                  :class="{
                    'projects-grid--favorites': section.id === 'Favorites'
                  }"
                >
                  <!-- Карточка создания нового проекта -->
                  <div
                    v-if="section.id === 'MyProjects'"
                    v-permission-disabled="{
                      resource: 'general.projects',
                      action: 'create'
                    }"
                    class="project-card project-card--new"
                    data-testid="ProjectsPage-NewCard"
                    @click="openCreateModal"
                  >
                    <div class="project-card__center">
                      <span class="project-card__new-text">
                        Новый проект
                        <YIcon name="plus" :height="14" :width="14" />
                      </span>
                    </div>
                  </div>

                  <!-- Существующие проекты -->
                  <div
                    v-for="project in section.projects"
                    :key="project.id"
                    class="project-card"
                    draggable="true"
                    :aria-grabbed="state.draggedProjectId === project.id"
                    :class="{
                      'project-card--dragging':
                        state.draggedProjectId === project.id,
                      'project-card--drag-over':
                        state.projectDropTargetId === project.id,
                      'project-card--has-activity':
                        !!activityStore.counts.projects[project.id]
                    }"
                    :data-testid="
                      section.id === 'Favorites'
                        ? 'ProjectsPage-FavoriteCard'
                        : 'ProjectsPage-ProjectCard'
                    "
                    @click="openProject(project)"
                    @dragend="onProjectDragEnd"
                    @dragover.prevent="onProjectDragOver(project)"
                    @dragstart.stop="onProjectDragStart(project, $event)"
                    @drop.prevent.stop="onProjectDrop(project)"
                  >
                    <ActivityCounter
                      class="project-card__counter"
                      large
                      :count="activityStore.counts.projects[project.id] || 0"
                    />
                    <button
                      v-permission-disabled="{
                        resource: 'general.projects',
                        action: 'update'
                      }"
                      :class="[
                        'project-card__star',
                        { 'project-card__star--active': project.isFavorite }
                      ]"
                      :data-testid="
                        section.id === 'Favorites'
                          ? 'ProjectsPage-StarBtn'
                          : 'ProjectsPage-StarToggle'
                      "
                      :data-tour-id="
                        section.id === 'Favorites'
                          ? 'ProjectsPage-Button-Deistvie1-1'
                          : section.id === 'MyProjects'
                            ? 'ProjectsPage-Button-Deistvie3-3'
                            : undefined
                      "
                      @click.stop="toggleFavorite(project)"
                    >
                      <img
                        v-if="project.isFavorite"
                        alt="Убрать из избранного"
                        src="@/assets/icons/star-full.svg"
                      />
                      <img
                        v-else
                        alt="Добавить в избранное"
                        src="@/assets/icons/star.svg"
                      />
                    </button>

                    <button
                      v-if="canEditProject(project)"
                      v-permission-disabled="{
                        resource: 'general.projects',
                        action: 'update'
                      }"
                      class="project-card__edit"
                      data-testid="ProjectsPage-EditBtn"
                      :data-tour-id="
                        section.id === 'Favorites'
                          ? 'ProjectsPage-Button-Deistvie2-2'
                          : section.id === 'MyProjects'
                            ? 'ProjectsPage-Button-Deistvie4-4'
                            : undefined
                      "
                      @click.stop="openEditModal(project)"
                    >
                      <YIcon
                        color="var(--text-secondary)"
                        name="editing"
                        :height="14"
                        :width="14"
                      />
                    </button>

                    <YTooltip
                      v-else-if="
                        taskBoardProjectsStore.currentBoardUserId &&
                        Number(taskBoardProjectsStore.currentBoardUserId) !==
                          project.createdById
                      "
                      class="project-card__creator"
                      data-testid="ProjectsPage-CreatorAvatar"
                      position="bottom-right"
                      size="small"
                      type="black"
                      :hint="
                        projectCreators.get(project.createdById)?.value ||
                        `Пользователь №${project.createdById}`
                      "
                      @click.stop
                    >
                      <BoardUserAvatar
                        border-radius="5px"
                        title=""
                        :image="projectCreators.get(project.createdById)?.image"
                        :name="
                          projectCreators.get(project.createdById)?.value ||
                          `Пользователь №${project.createdById}`
                        "
                        :size="20"
                      />
                    </YTooltip>

                    <div class="project-card__center">
                      <div class="project-card__name">
                        {{ project.title }}
                      </div>
                      <div class="project-card__divider" />
                    </div>

                    <div class="project-card__footer">
                      <ProjectMembersBadge
                        :count="project.membersCount"
                        :data-testid="
                          section.id === 'Favorites'
                            ? 'ProjectsPage-Members'
                            : 'ProjectsPage-MembersBadge'
                        "
                        :error="state.usersLoadError"
                        :loading="state.isUsersLoading"
                        :member-ids="project.membersIds"
                        :users="usersOptions"
                      />
                      <span
                        class="project-card__date"
                        :data-testid="
                          section.id === 'Favorites'
                            ? 'ProjectsPage-Date'
                            : 'ProjectsPage-DateLabel'
                        "
                      >
                        {{ formatDate(project.createdAt) }}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </component>
            <ProjectsTasksSection
              v-if="group.id === 'sections'"
              key="created"
              scope="created"
              title="Задачи, созданные мной"
              @open-task="openPersonalTask"
            />
            <ProjectsTasksSection
              v-if="group.id === 'sections'"
              key="assigned"
              scope="assigned"
              title="Задачи для меня"
              @open-task="openPersonalTask"
            />
          </div>
        </div>

        <ProjectsActivity @open-task="openActivityTask" />
        <ProjectPage
          v-if="mainTaskContext"
          :key="`${taskBoardProjectsStore.sessionRevision}:${mainTaskContext.projectId}`"
          modal-only
          :modal-project-id="mainTaskContext.projectId"
          @task-opened="handleActivityTaskOpened"
        />
      </div>

      <!-- Модальное окно создания / редактирования -->
      <ModalProject
        data-testid="ProjectsPage-ModalProject"
        :is-saving="state.isProjectSaving"
        :open="state.isModalOpen"
        :project="state.editingProject"
        :users-options="usersOptions"
        @unmount-close="closeModal"
        @unmount-delete="handleDeleteProject"
        @unmount-save="handleSaveProject"
      />
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue';
import { usePermissionsStore } from '@/stores/permissions';
import { PROJECTS_PERMISSIONS } from '@/utils/permissions/permission-policies';
import { useTour } from '@/extensions/use-tour';
import { projectsPageTour } from './projects-page.tour';
import { storeToRefs } from 'pinia';
import { useRoute, useRouter } from 'vue-router';
import BasePage from '@/components/BasePage/BasePage.vue';
import Loader from '@/UI/Loader.vue';
import ModalProject from '@/views/TaskBoard/ModalProject.vue';
import ProjectMembersBadge from '@/views/TaskBoard/ProjectMembersBadge.vue';
import BoardUserAvatar from '@/views/TaskBoard/BoardUserAvatar.vue';
import ProjectsGantt from '@/views/TaskBoard/ProjectsGantt.vue';
import ProjectPage from '@/views/TaskBoard/ProjectPage.vue';
import ProjectsActivity from '@/views/TaskBoard/ProjectsActivity.vue';
import ProjectsTasksSection from './ProjectsTasksSection.vue';
import type { IPersonalTaskItem } from './interface/personal-task';
import ActivityCounter from '@/views/TaskBoard/ActivityCounter.vue';
import { useTaskActivityStore } from '@/stores/task-activity';
import type {
  ITaskActivityEvent,
  IPendingActivityRead
} from './interface/task-activity';
import { getGanttTaskContext } from './utils/projects-gantt';
import type { ISwitchEmitItem } from '@/extensions/interface/interface';
import type { TagItem } from '@/views/TaskBoard/ModalProject.vue';
import {
  type IBoardProjectForm,
  type IBoardProjectItem,
  type IBoardUserOption,
  useTaskBoardProjectsStore
} from '@/stores/task-board-projects';
import type { ITaskAttributeDefinition } from '@/views/TaskBoard/interface/task-attribute';
import { useBoardNotifications } from '@/views/TaskBoard/composables/useBoardNotifications';
import { useAuthStore } from '@/stores/auth';
import type { TProjectsView } from './interface/projects-view';
import type {
  IProjectsSection,
  IProjectsSectionGroup
} from './interface/projects-section';
import { resolveProjectsView } from './utils/projects-view';
import { useProjectsSectionPreferences } from './composables/useProjectsSectionPreferences';

const taskBoardProjectsStore = useTaskBoardProjectsStore();
const sectionPreferences = useProjectsSectionPreferences();
const { projects, favoriteProjects, myProjects, usersOptions } = storeToRefs(
  taskBoardProjectsStore
);

/** Находит создателей по ID доски в уже загруженном справочнике без новых запросов. */
const projectCreators = computed<Map<number, IBoardUserOption>>(
  () => new Map(usersOptions.value.map(user => [Number(user.key), user]))
);

/** Разделы независимы: избранное и собственные проекты остаются также в общем списке. */
const projectSections = computed<IProjectsSection[]>(() => {
  const sections: IProjectsSection[] = [
    { id: 'Favorites', title: 'Избранное', projects: favoriteProjects.value },
    { id: 'AllProjects', title: 'Все проекты', projects: projects.value },
    { id: 'MyProjects', title: 'Мои проекты', projects: myProjects.value }
  ];

  // Как и прежде, пустое избранное не занимает место; остальные блоки всегда доступны.
  return sections.filter(
    section => section.id !== 'Favorites' || section.projects.length > 0
  );
});

/** Общая полоса прокрутки не проходит через ленту избранного и её угловые плашки. */
const projectSectionGroups = computed<IProjectsSectionGroup[]>(() => {
  const groups: IProjectsSectionGroup[] = [
    {
      id: 'favorites',
      sections: projectSections.value.filter(
        section => section.id === 'Favorites'
      )
    },
    {
      id: 'sections',
      sections: projectSections.value.filter(
        section => section.id !== 'Favorites'
      )
    }
  ];

  return groups.filter(group => group.sections.length > 0);
});

const { showError, showSuccess, showWarnings } = useBoardNotifications();

const router = useRouter();
const route = useRoute();
const authStore = useAuthStore();
const viewStorageKey = computed<string>(
  () => `task-board-projects-view:${authStore.getAuth?.id ?? 'anonymous'}`
);
const savedView = ref<TProjectsView>('main');

/** Читает только предпочтение вида; права, проекты и задачи в нём не хранятся. */
function readViewPreference(): TProjectsView {
  try {
    return resolveProjectsView(
      undefined,
      window.localStorage.getItem(viewStorageKey.value)
    );
  } catch {
    // Запрет локального хранилища не блокирует переключение страницы.
    return 'main';
  }
}

/** Запоминает выбранный вид отдельно для текущего аккаунта. */
function rememberView(view: TProjectsView): void {
  savedView.value = view;

  try {
    window.localStorage.setItem(viewStorageKey.value, view);
  } catch {
    // При недоступном хранилище выбор остаётся рабочим в текущем экране.
  }
}

watch(
  [() => route.query.view, viewStorageKey],
  () => {
    savedView.value = readViewPreference();
    if (route.query.view === 'gantt' || route.query.view === 'main') {
      rememberView(route.query.view);
    }
  },
  { immediate: true }
);

const activeView = computed<string>(() =>
  resolveProjectsView(route.query.view, savedView.value) === 'gantt'
    ? 'Диаграмма'
    : 'Основной вид'
);

/** Переключает представление, не меняя проекты и их персональный порядок. */
function handleViewChange(event: ISwitchEmitItem<string>): void {
  const view = event.value === 'Диаграмма' ? 'gantt' : 'main';
  rememberView(view);

  // Явное значение сохраняет корректными ссылки и кнопки истории браузера.
  void router.replace({
    query: {
      ...route.query,
      view,
      task: undefined,
      taskProject: undefined
    }
  });
}

const state = reactive({
  isModalOpen: false,
  isProjectSaving: false,
  isProjectsLoading: true,
  isUsersLoading: true,
  usersLoadError: '',
  draggedProjectId: null as number | null,
  draggedProjectIsFavorite: null as boolean | null,
  projectDropTargetId: null as number | null,
  editingProject: null as null | {
    id: number;
    createdById: number;
    title: string;
    prefix: string;
    description: string;
    membersIds: string[];
    createdAt: string;
    tags?: TagItem[];
    attributesOwnerOnly?: boolean;
    taskAttributeDefinitions?: ITaskAttributeDefinition[];
  }
});

const activityStore = useTaskActivityStore();
const mainTaskContext = computed(() =>
  getGanttTaskContext(route.query.taskProject, route.query.task, projects.value)
);
let pendingActivityRead: IPendingActivityRead | null = null;
let openedActivityTaskId: number | null = null;

/** Открывает тот же modal-only экран; само отображение списка не меняет непрочитанное. */
async function openPersonalTask(item: IPersonalTaskItem): Promise<void> {
  pendingActivityRead = null;
  await router.push({
    query: {
      ...route.query,
      view: 'main',
      taskProject: String(item.projectId),
      task: String(item.task.id)
    }
  });
}

watch([() => route.query.task, () => authStore._sessionRevision], () => {
  openedActivityTaskId = null;
});

/** Ссылка использует текущее расположение задачи, даже если событие относится к прежнему проекту. */
async function openActivityTask(event: ITaskActivityEvent): Promise<void> {
  pendingActivityRead = {
    taskId: event.taskId,
    throughEventId: Math.max(
      event.id,
      ...activityStore.events
        .filter(item => item.taskId === event.taskId)
        .map(item => item.id)
    ),
    sessionRevision: authStore._sessionRevision
  };
  if (
    openedActivityTaskId === event.taskId &&
    mainTaskContext.value?.taskId === event.taskId
  ) {
    await handleActivityTaskOpened(event.taskId);
    return;
  }
  await router.push({
    query: {
      ...route.query,
      view: 'main',
      taskProject: String(event.taskProjectId),
      task: String(event.taskId)
    }
  });
}

/** Ошибка доступа/загрузки не снимает непрочитанное; параллельные новые события остаются новыми. */
async function handleActivityTaskOpened(taskId: number): Promise<void> {
  openedActivityTaskId = taskId;
  if (!pendingActivityRead) {
    await activityStore.markTaskRead(taskId);
    return;
  }
  if (pendingActivityRead.sessionRevision !== authStore._sessionRevision)
    return;
  if (pendingActivityRead.taskId !== taskId) {
    if (mainTaskContext.value?.taskId !== taskId) return;
    pendingActivityRead = null;
    await activityStore.markTaskRead(taskId);
    return;
  }
  const snapshot = pendingActivityRead;
  pendingActivityRead = null;
  const saved = await activityStore.markTaskRead(
    taskId,
    snapshot.throughEventId
  );
  if (!saved && snapshot.sessionRevision === authStore._sessionRevision)
    showError('Не удалось отметить изменения как прочитанные');
}

onMounted(async (): Promise<void> => {
  // Эти независимые чтения не должны ждать друг друга: Ганту нужен пользователь для «Я».
  const usersLoad = taskBoardProjectsStore.loadUsers().then(usersResult => {
    state.isUsersLoading = false;
    if (!usersResult.ok) {
      state.usersLoadError = usersResult.message;
      showError(usersResult.message);
    }
  });

  try {
    const projectsResult = await taskBoardProjectsStore.fetchProjects();
    if (!projectsResult.ok) {
      showError(projectsResult.message);
    }
  } finally {
    state.isProjectsLoading = false;
  }

  await usersLoad;
});

const toggleFavorite = async (project: IBoardProjectItem) => {
  const result = await taskBoardProjectsStore.toggleFavorite(project.id);
  if (!result.ok) {
    showError(result.message);
  }
};

/** Начинает перенос карточки и запоминает её раздел. */
const onProjectDragStart = (
  project: IBoardProjectItem,
  event: DragEvent
): void => {
  // Сохраняем прежнее правило: перетаскивание не меняет признак избранного.
  state.draggedProjectId = project.id;
  state.draggedProjectIsFavorite = project.isFavorite;
  if (event.dataTransfer) {
    // Стандартный payload сохраняет перенос рабочим во всех Chromium-браузерах.
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('text/plain', String(project.id));
  }
};

/** Показывает допустимое место вставки только в том же разделе проектов. */
const onProjectDragOver = (project: IBoardProjectItem): void => {
  // Между «Избранным» и обычными проектами карточку переносить нельзя.
  if (
    state.draggedProjectId === null ||
    state.draggedProjectId === project.id ||
    state.draggedProjectIsFavorite !== project.isFavorite
  ) {
    return;
  }
  state.projectDropTargetId = project.id;
};

/** Завершает перенос и сохраняет новый порядок проектов. */
const onProjectDrop = async (project: IBoardProjectItem): Promise<void> => {
  // Снимаем визуальное состояние до сетевого запроса.
  const draggedProjectId = state.draggedProjectId;
  const isSameSection = state.draggedProjectIsFavorite === project.isFavorite;
  onProjectDragEnd();

  if (
    draggedProjectId === null ||
    draggedProjectId === project.id ||
    !isSameSection
  ) {
    return;
  }

  // Store сам откатит оптимистичную перестановку, если сервер её не сохранит.
  const result = await taskBoardProjectsStore.reorderProjects(
    draggedProjectId,
    project.id
  );
  if (!result.ok) {
    showError(result.message);
  }
};

/** Очищает временное состояние переноса карточки. */
const onProjectDragEnd = (): void => {
  // Эти значения не должны влиять на следующий жест перетаскивания.
  state.draggedProjectId = null;
  state.draggedProjectIsFavorite = null;
  state.projectDropTargetId = null;
};

const formatDate = (dateStr: string): string => {
  const date = new Date(dateStr);
  const months = [
    'Янв',
    'Фев',
    'Мар',
    'Апр',
    'Май',
    'Июн',
    'Июл',
    'Авг',
    'Сен',
    'Окт',
    'Ноя',
    'Дек'
  ];
  return `${months[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;
};

const openProject = (project: IBoardProjectItem) => {
  router.push({
    name: 'project',
    params: { id: project.id },
    query: { title: project.title }
  });
};

const openCreateModal = () => {
  state.editingProject = null;
  state.isModalOpen = true;
};

/** Редактирование доступно администратору проекта с разрешением его роли. */
const canEditProject = (project: IBoardProjectItem): boolean => {
  return (
    !!taskBoardProjectsStore.currentBoardUserId &&
    Number(taskBoardProjectsStore.currentBoardUserId) ===
      Number(project.createdById) &&
    usePermissionsStore().canRequirement(PROJECTS_PERMISSIONS.update)
  );
};

/** Открывает редактирование проекта с независимой копией его атрибутов. */
const openEditModal = (project: IBoardProjectItem): void => {
  if (!canEditProject(project)) return;

  state.editingProject = {
    id: project.id,
    createdById: project.createdById,
    attributesOwnerOnly: project.attributesOwnerOnly ?? true,
    title: project.title,
    prefix: project.prefix,
    description: project.description || '',
    membersIds: [...project.membersIds],
    createdAt: project.createdAt,
    tags: project.tags || [],
    taskAttributeDefinitions: project.taskAttributeDefinitions.map(
      definition => ({ ...definition })
    )
  };
  state.isModalOpen = true;
};

const closeModal = (): void => {
  state.isModalOpen = false;
  state.editingProject = null;
};

const handleSaveProject = async (form: IBoardProjectForm): Promise<void> => {
  if (state.isProjectSaving) return;

  state.isProjectSaving = true;
  try {
    const result = await taskBoardProjectsStore.saveProject(
      form,
      state.editingProject?.id
    );

    if (!result.ok) {
      showError(result.message);
      return;
    }

    showWarnings(result.warnings);
    showSuccess(result.message);
    closeModal();
  } finally {
    state.isProjectSaving = false;
  }
};

const handleDeleteProject = async (id: number) => {
  const result = await taskBoardProjectsStore.deleteProject(id);
  if (!result.ok) {
    showError(result.message);
    return;
  }
  showSuccess(result.message);
  closeModal();
};

const { startThisTour } = useTour('projects-page-tour', projectsPageTour);
</script>

<style scoped>
.projects-root {
  display: flex;
  flex: 1;
  min-height: 0;
  overflow: hidden;
}

.projects-root :deep(.base-page__content) {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-height: 0;
  min-width: 0;
}

.projects-root :deep(.base-page__title) {
  flex-shrink: 0;
}

.projects-view-switch {
  flex-shrink: 0;
  width: fit-content;
  margin-top: 0;
  margin-bottom: 10px;
}

.projects-view-switch.switch-yui-kit-list {
  background: var(--surface-overlay);
}

.projects-page {
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 15px;
  min-height: 0;
  min-width: 0;
  height: 100%;
  /* Избранное и остальные разделы прокручиваются вместе, отдельно от истории. */
  overflow-x: hidden;
  overflow-y: auto;
}

.projects-page__favorites {
  flex-shrink: 0;
  min-width: 0;
  overflow: visible;
}

.projects-page__sections {
  display: flex;
  flex-shrink: 0;
  flex-direction: column;
  gap: 15px;
  min-height: 0;
  min-width: 0;
}

.projects-main-layout {
  display: grid;
  flex: 1;
  min-height: 0;
  grid-template-columns: minmax(0, 1fr) minmax(320px, 420px);
  gap: 20px;
  grid-template-rows: minmax(0, 1fr);
  overflow: hidden;
}

.project-card__counter {
  position: absolute;
  top: 0;
  right: 0;
  z-index: 1;
  transform: translate(50%, -50%);
}

.project-card--has-activity .project-card__edit {
  right: 52px;
}

.project-card--has-activity .project-card__center {
  padding-top: 20px;
}

@media (max-width: 1100px) {
  .projects-main-layout {
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: repeat(2, minmax(0, 1fr));
  }
}

/* Секции */
.projects-section.accordion-yui-kit,
.projects-section.accordion-yui-kit[open] {
  --background: var(--surface-overlay);
  --padding: 15px;
  --padding-bottom: 15px;
  flex-shrink: 0;
  min-width: 0;
  background: var(--surface-overlay);
  border-radius: 10px;
}

.projects-section :deep(.accordion-yui-kit__summary) {
  border-radius: 10px;
}

.projects-section__title {
  margin: 0;
  font-size: 14px;
  font-weight: 400;
  color: var(--text-primary);
}

/* Белый блок-контейнер */
.projects-section__body {
  min-width: 0;
  padding: 0 16px 0 15px;
}

/* Лента в родительском блоке, без белой панели и сворачивания. */
.projects-section--favorites {
  flex-shrink: 0;
  min-width: 0;
}

.projects-section--favorites .projects-section__body {
  padding: 0;
}

/* Грид карточек */
.projects-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

/* Полоса скрыта, но горизонтальная прокрутка доступна; запас сохраняет плашки на углах. */
.projects-grid--favorites {
  flex-wrap: nowrap;
  overflow-x: auto;
  overflow-y: hidden;
  scrollbar-width: none;
  padding: 16px 16px 10px 0;
}

.projects-grid--favorites::-webkit-scrollbar {
  display: none;
}

.projects-grid--favorites .project-card {
  flex-shrink: 0;
  background: var(--surface-overlay);
}

/* Карточка проекта */
.project-card {
  position: relative;
  display: flex;
  flex-direction: column;
  width: 250px;
  min-height: 140px;
  background: var(--surface-input-secondary);
  border-radius: 5px;
  border: 0.5px solid transparent;
  cursor: pointer;
  transition: all 0.2s ease;
  padding: 15px;
}

.project-card:hover {
  border-color: var(--border-hover);
}

.project-card--dragging {
  opacity: 0.55;
  transform: scale(0.98);
}

.project-card--drag-over {
  border-color: var(--text-brand);
  box-shadow:
    0 0 0 2px var(--surface-overlay),
    0 0 0 3px var(--text-brand);
}

/* Кнопка звёздочки */
.project-card__star {
  position: absolute;
  top: 10px;
  left: 10px;
  background: none;
  border: none;
  cursor: pointer;
  padding: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.2s ease;
}

.project-card__star img {
  width: 16px;
  height: 16px;
}

.project-card__star--active {
  opacity: 1;
}

.project-card:hover .project-card__star {
  opacity: 1;
}

/* Кнопка редактирования */
.project-card__edit {
  position: absolute;
  top: 10px;
  right: 10px;
  background: none;
  border: none;
  cursor: pointer;
  padding: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.2s ease;
}

.project-card:hover .project-card__edit {
  opacity: 1;
}

/* В чужом проекте место карандаша занимает тот же аватар, что и в карточке задачи. */
.project-card__creator {
  position: absolute;
  top: 10px;
  right: 10px;
  display: flex;
  opacity: 0;
  visibility: hidden;
  transition:
    opacity 0.2s ease,
    visibility 0.2s ease;
}

.project-card:hover .project-card__creator {
  opacity: 1;
  visibility: visible;
}

/* Подсказка телепортируется в body; только здесь сохраняем чёрный фон в обеих темах. */
:global(
    .tooltip-yui-kit__hint.tooltip-yui-kit__hint_black[data-testid='ProjectsPage-CreatorAvatar']
  ) {
  --tooltip-background-color: var(--text-black);
  --tooltip-color: var(--text-white);
}

/* Центральный блок */
.project-card__center {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  flex: 1;
  width: 100%;
}

/* Название проекта */
.project-card__name {
  font-size: 14px;
  font-weight: 700;
  color: var(--text-primary);
  text-align: center;
  line-height: 1.3;
  max-width: 200px;
  word-break: break-word;
}

/* Подчеркивание под названием */
.project-card__divider {
  display: none;
}

/* Футер карточки */
.project-card__footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  margin-top: auto;
  padding-top: 8px;
  border-top: 0.5px solid var(--border-table);
  white-space: nowrap;
}

.project-card__members {
  font-size: 12px;
  font-weight: 700;
  color: var(--text-secondary);
  background-color: var(--surface-overlay);
  border: 1px solid var(--border-table);
  border-radius: 5px;
  padding: 2px 6px;
}

.project-card__date {
  font-size: 11px;
  color: var(--text-disabled);
}

/* === Карточка "Новый проект" === */
.project-card--new {
  justify-content: center;
  align-items: center;
}

.project-card--new:hover {
  color: var(--text-brand);
}

.project-card__new-text {
  font-size: 14px;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 6px;
}
</style>
