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
        :users-options="usersOptions"
        @unmount-close="closeModal"
        @unmount-delete="handleDeleteProject"
        @unmount-save="handleSaveProject"
      />
    </template>
  </BasePage>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import BasePage from '@/components/BasePage/BasePage.vue';
import ModalProject from '@/views/TaskBoard/ModalProject.vue';
import type { TagItem } from '@/views/TaskBoard/ModalProject.vue';
import { useNotificationsStore } from '@/stores/notifications';
import boardApi from '@/utils/api/board-api';

const notificationsStore = useNotificationsStore();

function showError(message: string) {
  notificationsStore.addUserActionNotified({
    id: Date.now(),
    title: 'Ошибка',
    message,
    type: 'e'
  });
}

function showSuccess(message: string) {
  notificationsStore.addUserActionNotified({
    id: Date.now(),
    title: 'Успешно',
    message,
    type: 's'
  });
}

/** Извлечь читаемый текст ошибки из ответа NestJS */
function extractApiError(body: any, fallback: string): string {
  if (!body) return fallback;
  const msg = body.message;
  if (typeof msg === 'string') return msg;
  if (Array.isArray(msg)) return msg.join(', ');
  if (msg && typeof msg === 'object') {
    if (Array.isArray(msg.message)) return msg.message.join(', ');
    if (typeof msg.message === 'string') return msg.message;
  }
  return fallback;
}

const router = useRouter();

interface IProject {
  id: number;
  title: string;
  prefix: string;
  membersCount: number;
  createdAt: string;
  isFavorite: boolean;
  description: string;
  tags: TagItem[];
}

const state = reactive({
  projects: [] as IProject[],
  isModalOpen: false,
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

/* === API === */
async function fetchProjects() {
  try {
    const { ok, data } = await boardApi.get<any[]>('/projects');
    if (!ok || !Array.isArray(data)) {
      showError('Произошла ошибка при получении проектов');
      return;
    }

    state.projects = data.map((p: any) => ({
      id: p.id,
      title: p.title,
      prefix: p.prefix,
      membersCount: p.members?.length || 0,
      createdAt: p.createdAt,
      isFavorite: !!(p.favorites && p.favorites.length),
      description: p.description || '',
      tags: (p.tags || []).map((t: any) => ({
        value: String(t.id),
        label: t.label,
        color: t.color,
        bg: '#E8EEFF',
        description: t.description || ''
      }))
    }));
  } catch (error) {
    showError('Не удалось загрузить проекты');
  }
}

const usersOptions = ref<{ hint: string; key: string; value: string }[]>([]);

async function loadUsers() {
  try {
    const { ok, data } = await boardApi.get<any[]>('/users/list');
    if (!ok || !Array.isArray(data)) return;
    usersOptions.value = data.map((u: any) => {
      const login = u.login || u.initial || `User ${u.id}`;
      const initial = u.initial || login;
      return {
        hint: login,
        key: String(u.id),
        value: initial
      };
    });
  } catch {
    // пустой список пользователей
  }
}

onMounted(() => {
  fetchProjects();
  loadUsers();
});

const favoriteProjects = computed(() =>
  state.projects.filter(p => p.isFavorite)
);

const myProjects = computed(() => state.projects.filter(p => !p.isFavorite));

const toggleFavorite = async (project: IProject) => {
  try {
    const { ok, data } = await boardApi.patch<{ isFavorite: boolean }>(
      `/projects/${project.id}/favorite`
    );
    if (ok && data) project.isFavorite = data.isFavorite;
  } catch (error) {
    showError('Не удалось обновить избранное');
  }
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
    prefix: project.prefix,
    description: project.description || '',
    membersIds: ['1'], // TODO: получать реальные membersIds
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
  try {
    let result: { ok: boolean; data: any };
    const projectId = state.editingProject?.id;

    if (projectId) {
      result = await boardApi.put(`/projects/${projectId}`, {
        title: form.name,
        description: form.description,
        membersIds: form.membersIds.map(Number)
      });
    } else {
      result = await boardApi.post(`/projects`, {
        title: form.name,
        prefix: form.prefix,
        description: form.description,
        membersIds: form.membersIds.map(Number)
      });
    }

    if (!result.ok) {
      showError(extractApiError(result.data, 'Не удалось сохранить проект'));
      return;
    }

    const targetProjectId = projectId || result.data.id;

    // === Синхронизация тегов ===
    await syncProjectTags(targetProjectId, form.tags || []);

    showSuccess(projectId ? 'Проект обновлён' : 'Проект создан');
    await fetchProjects();
    closeModal();
  } catch (error) {
    showError('Не удалось сохранить проект');
  }
};

/**
 * Синхронизация тегов проекта с бэкендом:
 * - Новые теги (value начинается с 'tag_') → POST
 * - Изменённые теги → PUT
 * - Удалённые теги → DELETE
 */
async function syncProjectTags(projectId: number, formTags: TagItem[]) {
  // Получаем текущие теги с сервера
  const { ok, data: serverTags } = await boardApi.get<any[]>(
    `/projects/${projectId}/tags`
  );
  const existing = ok && Array.isArray(serverTags) ? serverTags : [];

  const existingIds = new Set(existing.map((t: any) => String(t.id)));
  const formIds = new Set(formTags.map(t => t.value));

  // 1. Создать новые теги (локальные, ещё не на сервере)
  for (const tag of formTags) {
    const isNew = tag.value.startsWith('tag_') || !existingIds.has(tag.value);
    if (isNew) {
      const { ok: createOk } = await boardApi.post(
        `/projects/${projectId}/tags`,
        {
          label: tag.label,
          color: tag.color,
          description: tag.description || ''
        }
      );
      if (!createOk) {
        showError(`Не удалось создать тег «${tag.label}»`);
      }
    }
  }

  // 2. Обновить изменённые теги
  for (const tag of formTags) {
    if (tag.value.startsWith('tag_') || !existingIds.has(tag.value)) continue;
    const server = existing.find((t: any) => String(t.id) === tag.value);
    if (!server) continue;

    const changed =
      server.label !== tag.label ||
      server.color !== tag.color ||
      (server.description || '') !== (tag.description || '');

    if (changed) {
      const { ok: updateOk } = await boardApi.put(`/tags/${tag.value}`, {
        label: tag.label,
        color: tag.color,
        description: tag.description || ''
      });
      if (!updateOk) {
        showError(`Не удалось обновить тег «${tag.label}»`);
      }
    }
  }

  // 3. Удалить теги, которые были убраны из формы
  for (const serverTag of existing) {
    if (!formIds.has(String(serverTag.id))) {
      const { ok: deleteOk } = await boardApi.delete(`/tags/${serverTag.id}`);
      if (!deleteOk) {
        showError(`Не удалось удалить тег «${serverTag.label}»`);
      }
    }
  }
}

const handleDeleteProject = async (id: number) => {
  try {
    const { ok } = await boardApi.delete(`/projects/${id}`);
    if (!ok) {
      showError('Не удалось удалить проект');
      return;
    }
    showSuccess('Проект удалён');
    await fetchProjects();
    closeModal();
  } catch (error) {
    showError('Не удалось удалить проект');
  }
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
