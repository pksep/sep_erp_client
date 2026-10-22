import { acceptHMRUpdate, defineStore } from 'pinia';
import useBoardApi, {
  extractBoardApiError,
  IBoardActionResult
} from '@/api/board';
import {
  generateProjectPrefix,
  getProjectPrefixCandidate,
  PROJECT_PREFIX_MAX_ATTEMPTS
} from '@/utils/project-prefix';
import type { ITaskAttributeDefinition } from '@/views/TaskBoard/interface/task-attribute';
import { useAuthStore } from '@/stores/auth';
import { useTaskBoardStore } from '@/stores/task-board';
import { getGanttSelfUser } from '@/views/TaskBoard/utils/projects-gantt';

export interface IBoardTagItem {
  value: string;
  label: string;
  color: string;
  bg: string;
  description: string;
}

export interface IBoardUserOption {
  key: string;
  value: string;
  hint: string;
  fullName: string;
  serviceNumber: string;
  image: string | null;
}

export interface IBoardProjectItem {
  id: number;
  title: string;
  prefix: string;
  createdById: number;
  membersCount: number;
  membersIds: string[];
  createdAt: string;
  isFavorite: boolean;
  description: string;
  tags: IBoardTagItem[];
  attributesOwnerOnly?: boolean;
  taskAttributeDefinitions: ITaskAttributeDefinition[];
}

export interface IBoardProjectForm {
  name: string;
  prefix: string;
  description: string;
  membersIds: string[];
  tags: IBoardTagItem[];
  attributesOwnerOnly?: boolean;
  taskAttributeDefinitions: ITaskAttributeDefinition[];
}

const boardApi = useBoardApi();

/** Создаёт проект с автоматически подобранным свободным ключом. */
async function createProjectWithUniquePrefix(
  payload: Record<string, unknown>,
  title: string
): Promise<Awaited<ReturnType<typeof boardApi.createProject>>> {
  const basePrefix = generateProjectPrefix(title);

  for (let attempt = 0; attempt <= PROJECT_PREFIX_MAX_ATTEMPTS; attempt += 1) {
    const prefix = getProjectPrefixCandidate(basePrefix, attempt);
    const availabilityResult = await boardApi.checkProjectPrefix(prefix);

    if (!availabilityResult.ok) {
      return availabilityResult;
    }
    if (typeof availabilityResult.data?.available !== 'boolean') {
      return {
        ok: false,
        status: 502,
        data: { message: 'Сервер не подтвердил уникальность ключа проекта' }
      };
    }
    if (!availabilityResult.data.available) {
      continue;
    }

    const createResult = await boardApi.createProject({
      ...payload,
      prefix
    });

    // При конкурентном создании повторно подбираем следующий ключ.
    if (!createResult.ok && createResult.status === 409) {
      continue;
    }

    return createResult;
  }

  return {
    ok: false,
    status: 409,
    data: { message: 'Не удалось подобрать свободный ключ проекта' }
  };
}

function mapProjectTag(tag: any): IBoardTagItem {
  return {
    value: String(tag.id),
    label: tag.label,
    color: tag.color,
    bg: '#E8EEFF',
    description: tag.description || ''
  };
}

function mapProject(project: any): IBoardProjectItem {
  return {
    id: project.id,
    title: project.title,
    prefix: project.prefix,
    createdById: Number(project.createdById),
    membersCount: project.members?.length || 0,
    membersIds: (project.members || []).map((member: any) =>
      String(member.userId)
    ),
    createdAt: project.createdAt,
    isFavorite: Boolean(project.favorites?.length),
    description: project.description || '',
    attributesOwnerOnly: project.attributesOwnerOnly !== false,
    tags: (project.tags || []).map(mapProjectTag),
    taskAttributeDefinitions: Array.isArray(project.taskAttributeDefinitions)
      ? project.taskAttributeDefinitions.map(
          (definition: ITaskAttributeDefinition) => ({
            id: String(definition.id),
            name: String(definition.name),
            type: definition.type
          })
        )
      : []
  };
}

function mapBoardUser(user: any): IBoardUserOption {
  const login = user.login || user.initial || `User ${user.id}`;
  const fullName = user.initial || login;
  const serviceNumber = user.serviceNumber || user.tabel || '';

  return {
    fullName,
    hint: login,
    image: typeof user.image === 'string' && user.image ? user.image : null,
    key: String(user.id),
    serviceNumber,
    value: login
  };
}

export const useTaskBoardProjectsStore = defineStore('task_board_projects', {
  state: () => ({
    projects: [] as IBoardProjectItem[],
    usersOptions: [] as IBoardUserOption[],
    sessionRevision: 0
  }),
  getters: {
    /** Общий кэш Board ID для полей задачи, без совпадения с произвольным ERP ID. */
    currentBoardUserId(state): string | null {
      return (
        getGanttSelfUser(
          state.usersOptions.length
            ? state.usersOptions
            : useTaskBoardStore().usersOptions,
          useAuthStore().getAuth?.tabel
        )?.key ?? null
      );
    },
    favoriteProjects: state =>
      state.projects.filter(project => project.isFavorite),
    /** Показывает созданные текущим пользователем проекты независимо от избранного. */
    myProjects(state): IBoardProjectItem[] {
      // ID пользователя ERP и доски различаются: используем штатное сопоставление по табелю.
      const self = getGanttSelfUser(
        state.usersOptions,
        useAuthStore().getAuth?.tabel
      );
      const ownerId = Number(self?.key);

      if (!Number.isSafeInteger(ownerId) || ownerId <= 0) return [];

      return state.projects.filter(project => project.createdById === ownerId);
    }
  },
  actions: {
    /** Удаляет снимки предыдущего аккаунта и запрещает поздний откат его порядка. */
    resetSessionState(): void {
      this.sessionRevision += 1;
      this.projects = [];
      this.usersOptions = [];
    },

    async fetchProjects(): Promise<IBoardActionResult<IBoardProjectItem[]>> {
      const sessionRevision = this.sessionRevision;
      try {
        const { ok, data } = await boardApi.fetchProjects();
        if (
          sessionRevision !== this.sessionRevision ||
          !ok ||
          !Array.isArray(data)
        ) {
          return {
            ok: false,
            message: 'Произошла ошибка при получении проектов'
          };
        }

        this.projects = data.map(mapProject);
        return { ok: true, message: '', data: this.projects };
      } catch {
        return { ok: false, message: 'Не удалось загрузить проекты' };
      }
    },

    async loadUsers(): Promise<IBoardActionResult<IBoardUserOption[]>> {
      const sessionRevision = this.sessionRevision;
      try {
        const { ok, data } = await boardApi.fetchUsers();
        if (
          sessionRevision !== this.sessionRevision ||
          !ok ||
          !Array.isArray(data)
        ) {
          return {
            ok: false,
            message: 'Произошла ошибка при получении пользователей'
          };
        }

        this.usersOptions = data.map(mapBoardUser);
        return { ok: true, message: '', data: this.usersOptions };
      } catch {
        return {
          ok: false,
          message: 'Произошла ошибка при получении пользователей'
        };
      }
    },

    async toggleFavorite(
      projectId: number
    ): Promise<IBoardActionResult<boolean>> {
      try {
        const { ok, data } = await boardApi.toggleFavorite(projectId);
        if (!ok || !data) {
          return { ok: false, message: 'Не удалось обновить избранное' };
        }

        const project = this.projects.find(item => item.id === projectId);
        if (project) {
          project.isFavorite = data.isFavorite;
        }

        return { ok: true, message: '', data: data.isFavorite };
      } catch {
        return { ok: false, message: 'Не удалось обновить избранное' };
      }
    },

    async saveProject(
      form: IBoardProjectForm,
      projectId?: number
    ): Promise<IBoardActionResult<number>> {
      try {
        const payload = {
          title: form.name,
          attributesOwnerOnly: form.attributesOwnerOnly ?? true,
          description: form.description,
          membersIds: form.membersIds.map(Number),
          taskAttributeDefinitions: form.taskAttributeDefinitions
        };

        const result = projectId
          ? await boardApi.updateProject(projectId, payload)
          : await createProjectWithUniquePrefix(payload, form.name);

        if (!result.ok) {
          return {
            ok: false,
            message: extractBoardApiError(
              result.data,
              'Не удалось сохранить проект'
            )
          };
        }

        const targetProjectId = projectId || result.data?.id;
        if (!targetProjectId) {
          return {
            ok: false,
            message: 'Не удалось определить проект после сохранения'
          };
        }

        const warnings = await this.syncProjectTags(
          targetProjectId,
          form.tags || []
        );
        const refreshResult = await this.fetchProjects();
        if (!refreshResult.ok) {
          return refreshResult as IBoardActionResult<number>;
        }

        return {
          ok: true,
          message: projectId ? 'Проект обновлён' : 'Проект создан',
          data: targetProjectId,
          warnings
        };
      } catch {
        return { ok: false, message: 'Не удалось сохранить проект' };
      }
    },

    async deleteProject(projectId: number): Promise<IBoardActionResult> {
      try {
        const { ok, data } = await boardApi.deleteProject(projectId);
        if (!ok) {
          return {
            ok: false,
            message: extractBoardApiError(
              data,
              'Не удалось перенести проект в архив'
            )
          };
        }

        this.projects = this.projects.filter(
          project => project.id !== projectId
        );
        return { ok: true, message: 'Проект перенесён в архив' };
      } catch {
        return { ok: false, message: 'Не удалось перенести проект в архив' };
      }
    },

    /** Сохраняет новый персональный порядок проектов с откатом при ошибке API. */
    async reorderProjects(
      draggedProjectId: number,
      targetProjectId: number
    ): Promise<IBoardActionResult> {
      const sessionRevision = this.sessionRevision;
      // Копия нужна, чтобы вернуть карточки на место при сетевой ошибке.
      const previousProjects = [...this.projects];
      const draggedIndex = this.projects.findIndex(
        project => project.id === draggedProjectId
      );
      const targetIndex = this.projects.findIndex(
        project => project.id === targetProjectId
      );

      // Повреждённое состояние не должно отправляться на сервер.
      if (draggedIndex < 0 || targetIndex < 0 || draggedIndex === targetIndex) {
        return { ok: true, message: '' };
      }

      // Сначала переставляем карточку на экране, чтобы интерфейс реагировал сразу.
      const [draggedProject] = this.projects.splice(draggedIndex, 1);
      // Исходная позиция цели позволяет одинаково корректно двигать карточку
      // как вверх, так и вниз, включая обмен местами двух соседних проектов.
      this.projects.splice(targetIndex, 0, draggedProject);

      try {
        // Сервер получает полный порядок, поэтому не может оставить дубликаты позиций.
        const result = await boardApi.reorderProjects(
          this.projects.map(project => project.id)
        );
        if (!result.ok) {
          if (sessionRevision === this.sessionRevision)
            this.projects = previousProjects;
          return {
            ok: false,
            message: extractBoardApiError(
              result.data,
              'Не удалось изменить порядок проектов'
            )
          };
        }

        return { ok: true, message: '' };
      } catch {
        // При исключении также возвращаем порядок, который был подтверждён сервером.
        if (sessionRevision === this.sessionRevision)
          this.projects = previousProjects;
        return { ok: false, message: 'Не удалось изменить порядок проектов' };
      }
    },

    async syncProjectTags(projectId: number, formTags: IBoardTagItem[]) {
      const warnings: string[] = [];

      const { ok, data: serverTags } =
        await boardApi.fetchProjectTags(projectId);
      const existing = ok && Array.isArray(serverTags) ? serverTags : [];
      const existingIds = new Set(existing.map((tag: any) => String(tag.id)));
      const formIds = new Set(formTags.map(tag => tag.value));

      for (const tag of formTags) {
        const isNew =
          tag.value.startsWith('tag_') || !existingIds.has(tag.value);
        if (!isNew) continue;

        const { ok: createOk } = await boardApi.createProjectTag(projectId, {
          label: tag.label,
          color: tag.color,
          description: tag.description || ''
        });

        if (!createOk) {
          warnings.push(`Не удалось создать тег «${tag.label}»`);
        }
      }

      for (const tag of formTags) {
        if (tag.value.startsWith('tag_') || !existingIds.has(tag.value))
          continue;

        const serverTag = existing.find(
          (item: any) => String(item.id) === tag.value
        );
        if (!serverTag) continue;

        const changed =
          serverTag.label !== tag.label ||
          serverTag.color !== tag.color ||
          (serverTag.description || '') !== (tag.description || '');

        if (!changed) continue;

        const { ok: updateOk } = await boardApi.updateTag(Number(tag.value), {
          label: tag.label,
          color: tag.color,
          description: tag.description || ''
        });

        if (!updateOk) {
          warnings.push(`Не удалось обновить тег «${tag.label}»`);
        }
      }

      for (const serverTag of existing) {
        if (formIds.has(String(serverTag.id))) continue;

        const { ok: deleteOk } = await boardApi.deleteTag(serverTag.id);
        if (!deleteOk) {
          warnings.push(`Не удалось удалить тег «${serverTag.label}»`);
        }
      }

      return warnings;
    }
  }
});

if (import.meta.hot) {
  import.meta.hot.accept(
    acceptHMRUpdate(useTaskBoardProjectsStore, import.meta.hot)
  );
}
