<template>
  <BasePage
    data-testid="ProjectsPage"
    data-tour-id="ProjectsPage-Main"
    @unmount-support="startThisTour"
  >
    <template #title> {{ $tt('leftMenu.projects') }} </template>

    <template #default>
      <Loader
        v-if="state.isProjectsLoading"
        data-testid="ProjectsPage-Loader"
      />
      <div v-else class="projects-page" data-testid="ProjectsPage-Main">
        <!-- Избранное -->
        <section
          v-if="favoriteProjects.length"
          class="projects-section"
          data-testid="ProjectsPage-Favorites"
        >
          <div class="projects-section__body">
            <h3 class="projects-section__title">Избранное</h3>
            <div class="projects-grid">
              <div
                v-for="project in favoriteProjects"
                :key="project.id"
                class="project-card"
                data-testid="ProjectsPage-FavoriteCard"
                draggable="true"
                :aria-grabbed="state.draggedProjectId === project.id"
                :class="{
                  'project-card--dragging':
                    state.draggedProjectId === project.id,
                  'project-card--drag-over':
                    state.projectDropTargetId === project.id
                }"
                @click="openProject(project)"
                @dragend="onProjectDragEnd"
                @dragover.prevent="onProjectDragOver(project)"
                @dragstart.stop="onProjectDragStart(project, $event)"
                @drop.prevent.stop="onProjectDrop(project)"
              >
                <button
                  v-permission-disabled="{
                    resource: 'general.projects',
                    action: 'update'
                  }"
                  class="project-card__star project-card__star--active"
                  data-testid="ProjectsPage-StarBtn"
                  data-tour-id="ProjectsPage-Button-Deistvie1-1"
                  @click.stop="toggleFavorite(project)"
                >
                  <img
                    alt="Убрать из избранного"
                    src="@/assets/icons/star-full.svg"
                  />
                </button>

                <button
                  v-permission-disabled="{
                    resource: 'general.projects',
                    action: 'update'
                  }"
                  class="project-card__edit"
                  data-testid="ProjectsPage-EditBtn"
                  data-tour-id="ProjectsPage-Button-Deistvie2-2"
                  @click.stop="openEditModal(project)"
                >
                  <YIcon
                    color="var(--text-secondary)"
                    name="editing"
                    :height="14"
                    :width="14"
                  />
                </button>

                <div class="project-card__center">
                  <div class="project-card__name">
                    {{ project.title }}
                  </div>
                  <div class="project-card__divider" />
                </div>

                <div class="project-card__footer">
                  <ProjectMembersBadge
                    data-testid="ProjectsPage-Members"
                    :count="project.membersCount"
                    :error="state.usersLoadError"
                    :loading="state.isUsersLoading"
                    :member-ids="project.membersIds"
                    :users="usersOptions"
                  />
                  <span
                    class="project-card__date"
                    data-testid="ProjectsPage-Date"
                  >
                    {{ formatDate(project.createdAt) }}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- Мои проекты -->
        <section class="projects-section" data-testid="ProjectsPage-MyProjects">
          <div class="projects-section__body">
            <h3 class="projects-section__title">Мои проекты</h3>
            <div class="projects-grid">
              <!-- Карточка создания нового проекта -->
              <div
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
                v-for="project in myProjects"
                :key="project.id"
                class="project-card"
                data-testid="ProjectsPage-ProjectCard"
                draggable="true"
                :aria-grabbed="state.draggedProjectId === project.id"
                :class="{
                  'project-card--dragging':
                    state.draggedProjectId === project.id,
                  'project-card--drag-over':
                    state.projectDropTargetId === project.id
                }"
                @click="openProject(project)"
                @dragend="onProjectDragEnd"
                @dragover.prevent="onProjectDragOver(project)"
                @dragstart.stop="onProjectDragStart(project, $event)"
                @drop.prevent.stop="onProjectDrop(project)"
              >
                <button
                  v-permission-disabled="{
                    resource: 'general.projects',
                    action: 'update'
                  }"
                  data-testid="ProjectsPage-StarToggle"
                  data-tour-id="ProjectsPage-Button-Deistvie3-3"
                  :class="[
                    'project-card__star',
                    { 'project-card__star--active': project.isFavorite }
                  ]"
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
                  v-permission-disabled="{
                    resource: 'general.projects',
                    action: 'update'
                  }"
                  class="project-card__edit"
                  data-testid="ProjectsPage-EditBtn"
                  data-tour-id="ProjectsPage-Button-Deistvie4-4"
                  @click.stop="openEditModal(project)"
                >
                  <YIcon
                    color="var(--text-secondary)"
                    name="editing"
                    :height="14"
                    :width="14"
                  />
                </button>

                <div class="project-card__center">
                  <div class="project-card__name">
                    {{ project.title }}
                  </div>
                  <div class="project-card__divider" />
                </div>

                <div class="project-card__footer">
                  <ProjectMembersBadge
                    data-testid="ProjectsPage-MembersBadge"
                    :count="project.membersCount"
                    :error="state.usersLoadError"
                    :loading="state.isUsersLoading"
                    :member-ids="project.membersIds"
                    :users="usersOptions"
                  />
                  <span
                    class="project-card__date"
                    data-testid="ProjectsPage-DateLabel"
                  >
                    {{ formatDate(project.createdAt) }}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>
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
import { useTour } from '@/extensions/use-tour';
import { projectsPageTour } from './projects-page.tour';
import { onMounted, reactive } from 'vue';
import { storeToRefs } from 'pinia';
import { useRouter } from 'vue-router';
import BasePage from '@/components/BasePage/BasePage.vue';
import Loader from '@/UI/Loader.vue';
import ModalProject from '@/views/TaskBoard/ModalProject.vue';
import ProjectMembersBadge from '@/views/TaskBoard/ProjectMembersBadge.vue';
import type { TagItem } from '@/views/TaskBoard/ModalProject.vue';
import {
  IBoardProjectItem,
  useTaskBoardProjectsStore
} from '@/stores/task-board-projects';
import { useBoardNotifications } from '@/views/TaskBoard/composables/useBoardNotifications';

const taskBoardProjectsStore = useTaskBoardProjectsStore();
const { favoriteProjects, myProjects, usersOptions } = storeToRefs(
  taskBoardProjectsStore
);
const { showError, showSuccess, showWarnings } = useBoardNotifications();

const router = useRouter();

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
    title: string;
    prefix: string;
    description: string;
    membersIds: string[];
    createdAt: string;
    tags?: TagItem[];
  }
});

onMounted(async () => {
  try {
    const projectsResult = await taskBoardProjectsStore.fetchProjects();
    if (!projectsResult.ok) {
      showError(projectsResult.message);
    }
  } finally {
    state.isProjectsLoading = false;
  }

  const usersResult = await taskBoardProjectsStore.loadUsers();
  state.isUsersLoading = false;
  if (!usersResult.ok) {
    state.usersLoadError = usersResult.message;
    showError(usersResult.message);
  }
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
  // Проекты из «Избранного» и общего списка сортируются только внутри раздела.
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

const openEditModal = (project: IBoardProjectItem) => {
  state.editingProject = {
    id: project.id,
    title: project.title,
    prefix: project.prefix,
    description: project.description || '',
    membersIds: [...project.membersIds],
    createdAt: project.createdAt,
    tags: project.tags || []
  };
  state.isModalOpen = true;
};

const closeModal = () => {
  state.isModalOpen = false;
  state.editingProject = null;
};

const handleSaveProject = async (form: {
  name: string;
  prefix: string;
  description: string;
  membersIds: string[];
  tags: TagItem[];
}) => {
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
.projects-page {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

/* Секции */
.projects-section__title {
  font-size: 14px;
  font-weight: 400;
  color: var(--text-primary);
  margin-top: 0;
  margin-bottom: 12px;
}

/* Белый блок-контейнер */
.projects-section__body {
  background: var(--surface-overlay);
  padding: 15px;
  border-radius: 10px;
}

/* Грид карточек */
.projects-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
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
