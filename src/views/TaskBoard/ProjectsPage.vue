<template>
  <BasePage data-testid="ProjectsPage">
    <template #title> {{ $tt('leftMenu.projects') }} </template>

    <template #default>
      <div class="projects-page" data-testid="ProjectsPage-Main">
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
                @click="openProject(project)"
              >
                <button
                  class="project-card__star project-card__star--active"
                  data-testid="ProjectsPage-StarBtn"
                  @click.stop="toggleFavorite(project)"
                >
                  <img
                    alt="Убрать из избранного"
                    src="@/assets/icons/star-full.svg"
                  />
                </button>

                <button
                  class="project-card__edit"
                  data-testid="ProjectsPage-EditBtn"
                  @click.stop="openEditModal(project)"
                >
                  <YIcon
                    color="var(--text-neutral-color)"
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
                  <span
                    class="project-card__members"
                    data-testid="ProjectsPage-Members"
                  >
                    {{ project.membersCount }} участников
                  </span>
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
                class="project-card project-card--new"
                data-testid="ProjectsPage-NewCard"
                @click="openCreateModal"
              >
                <div class="project-card__center">
                  <span class="project-card__new-text">
                    Новый проект
                    <YIcon
                      color="var(--text-black)"
                      name="plus"
                      :height="14"
                      :width="14"
                    />
                  </span>
                </div>
              </div>

              <!-- Существующие проекты -->
              <div
                v-for="project in myProjects"
                :key="project.id"
                class="project-card"
                data-testid="ProjectsPage-ProjectCard"
                @click="openProject(project)"
              >
                <button
                  data-testid="ProjectsPage-StarToggle"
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
                  class="project-card__edit"
                  data-testid="ProjectsPage-EditBtn"
                  @click.stop="openEditModal(project)"
                >
                  <YIcon
                    color="var(--text-neutral-color)"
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
                  <span
                    class="project-card__members"
                    data-testid="ProjectsPage-MembersBadge"
                  >
                    {{ project.membersCount }} участников
                  </span>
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
        :open="state.isModalOpen"
        :project="state.editingProject"
        @unmount-close="closeModal"
        @unmount-delete="handleDeleteProject"
        @unmount-save="handleSaveProject"
      />
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import { computed, reactive } from 'vue';
import { useRouter } from 'vue-router';
import BasePage from '@/components/BasePage/BasePage.vue';
import ModalProject from '@/views/TaskBoard/ModalProject.vue';
import type { TagItem } from '@/views/TaskBoard/ModalProject.vue';

const router = useRouter();

interface IProject {
  id: number;
  title: string;
  membersCount: number;
  createdAt: string;
  isFavorite: boolean;
  description: string;
  tags: TagItem[];
}

// Мок-данные для начальной вёрстки
const state = reactive({
  projects: [
    {
      id: 1,
      title: 'Наименование проекта',
      membersCount: 6,
      createdAt: '2023-08-12',
      isFavorite: true,
      description: '',
      tags: []
    },
    {
      id: 2,
      title: 'Наименование проекта',
      membersCount: 6,
      createdAt: '2023-08-12',
      isFavorite: false,
      description: '',
      tags: []
    },
    {
      id: 3,
      title: 'Редизайн интерфейса',
      membersCount: 3,
      createdAt: '2024-01-15',
      isFavorite: false,
      description: '',
      tags: []
    },
    {
      id: 4,
      title: 'Автоматизация склада',
      membersCount: 8,
      createdAt: '2024-03-20',
      isFavorite: true,
      description: '',
      tags: []
    }
  ] as IProject[],
  isModalOpen: false,
  editingProject: null as null | {
    id: number;
    title: string;
    description: string;
    membersIds: string[];
    createdAt: string;
    tags?: TagItem[];
  }
});

const favoriteProjects = computed(() =>
  state.projects.filter(p => p.isFavorite)
);

const myProjects = computed(() => state.projects.filter(p => !p.isFavorite));

const toggleFavorite = (project: IProject) => {
  project.isFavorite = !project.isFavorite;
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

const openProject = (project: IProject) => {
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

const openEditModal = (project: IProject) => {
  state.editingProject = {
    id: project.id,
    title: project.title,
    description: project.description || '',
    membersIds: ['1'],
    createdAt: project.createdAt,
    tags: project.tags || []
  };
  state.isModalOpen = true;
};

const closeModal = () => {
  state.isModalOpen = false;
  state.editingProject = null;
};

const handleSaveProject = (form: {
  name: string;
  description: string;
  membersIds: string[];
  tags: TagItem[];
}) => {
  if (state.editingProject) {
    const project = state.projects.find(p => p.id === state.editingProject!.id);
    if (project) {
      project.title = form.name;
      project.description = form.description;
      project.tags = form.tags;
      // Сохраняем теги в localStorage для ProjectPage
      localStorage.setItem(
        `project_tags_${project.id}`,
        JSON.stringify(form.tags)
      );
    }
  } else {
    const newId = Date.now();
    state.projects.push({
      id: newId,
      title: form.name,
      membersCount: form.membersIds.length,
      createdAt: new Date().toISOString().slice(0, 10),
      isFavorite: false,
      description: form.description,
      tags: form.tags
    });
    localStorage.setItem(`project_tags_${newId}`, JSON.stringify(form.tags));
  }
  closeModal();
};

const handleDeleteProject = (id: number) => {
  state.projects = state.projects.filter(p => p.id !== id);
  closeModal();
};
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
  color: var(--text-black);
  margin-top: 0;
  margin-bottom: 12px;
}

/* Белый блок-контейнер */
.projects-section__body {
  background: var(--white);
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
  background: #f8f9fd;
  border-radius: 5px;
  border: 0.5px solid transparent;
  cursor: pointer;
  transition: border-color 0.2s ease;
  padding: 15px;
}

.project-card:hover {
  border-color: var(--border-primary-color);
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
  color: var(--text-black);
  text-align: center;
  line-height: 1.3;
  max-width: 200px;
  word-break: break-word;
}

/* Подчеркивание под названием — больше не используется, разделитель в footer */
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
  border-top: 0.5px solid var(--neutral-border, #e7e7e7);
  white-space: nowrap;
}

.project-card__members {
  font-size: 12px;
  font-weight: 700;
  color: #757d8a;
  background-color: var(--white);
  border: 1px solid #e7e7e7;
  border-radius: 5px;
  padding: 2px 6px;
}

.project-card__date {
  font-size: 11px;
  color: var(--text-light-color);
}

/* === Карточка "Новый проект" === */
.project-card--new {
  background: #f8f9fd;
  justify-content: center;
  align-items: center;
}

.project-card--new:hover {
  border-color: #9cbeff;
}

.project-card--new:hover .project-card__new-text {
  color: #77a6ff;
}

.project-card--new:hover .project-card__new-text svg {
  color: #77a6ff;
}

.project-card__new-text {
  font-size: 14px;
  font-weight: 500;
  color: var(--text-black);
  display: flex;
  align-items: center;
  gap: 6px;
}
</style>
