<template>
  <ModalRight
    class="project-modal short-information__modal"
    display-close-btn
    :data-testid="props.dataTestid"
    :data-tour-id="
      props.open
        ? isEditMode
          ? 'ModalProject-Edit'
          : 'ModalProject-Main'
        : undefined
    "
    :open="
      props.open &&
      canManageProject &&
      (!isEditMode ||
        permissionsStore.canRequirement(PROJECTS_PERMISSIONS.update))
    "
    @unmount-close="handleCancel"
    @unmount-support="startThisTour"
  >
    <template #title>
      {{ isEditMode ? 'Редактирование проекта' : 'Создание проекта' }}
    </template>

    <template #default>
      <section
        class="short-information"
        :data-testid="`${props.dataTestid}-Section`"
      >
        <div class="project-modal__metadata">
          <!-- Администратор -->
          <div
            class="short-information__information"
            data-tour-id="ModalProject-Administrator"
          >
            <span class="short-information__information-title"
              >Администратор:</span
            >
            <span class="short-information__information-text">
              {{ adminName }}
            </span>
          </div>

          <!-- Дата создания -->
          <div
            class="short-information__information"
            data-tour-id="ModalProject-CreatedDate"
          >
            <span class="short-information__information-title"
              >Дата создания:</span
            >
            <span class="short-information__information-text">
              {{ createdDate }}
            </span>
          </div>
        </div>
        <!-- Наименование -->
        <div
          class="short-information__category"
          data-tour-id="ModalProject-Name"
        >
          <h4 class="short-information__category-title">Наименование</h4>
          <YInput
            v-model="state.form.name"
            class="minor project-modal__name"
            hide-clear-button
            :data-testid="`${props.dataTestid}-NameInput`"
            :placeholder="isEditMode ? '' : 'Введите наименование'"
          />
        </div>

        <!-- Участники -->
        <div
          class="short-information__category"
          data-tour-id="ModalProject-Members"
        >
          <h4 class="short-information__category-title">Участники</h4>
          <BoardUserFilter
            v-model="state.form.membersIds"
            class="project-modal__filter"
            default-option="Не выбраны"
            title="Участники:"
            :data-testid="`${props.dataTestid}-MembersFilter`"
            :options="usersOptions"
          />
        </div>

        <!-- Теги -->
        <div
          class="short-information__category"
          data-tour-id="ModalProject-Tags"
        >
          <h4 class="short-information__category-title">Теги</h4>
          <div class="project-modal__tags">
            <div
              v-for="tag in state.form.tags"
              :key="tag.value"
              class="project-modal__tag"
            >
              <YBadges
                v-permission-disabled="PROJECTS_PERMISSIONS.update"
                class="project-modal__tag-label"
                choosed
                disabled
                :text="tag.label"
                :type="getTaskTagBadgeType(tag.color)"
                @click="openEditTag(tag)"
              />
              <button
                v-permission-disabled="tagArchivePermission"
                class="project-modal__tag-remove"
                data-tour-id="ModalProject-Button-Element-1"
                type="button"
                :aria-label="`Удалить тег ${tag.label}`"
                @click.stop="confirmDeleteTag(tag)"
              >
                <YIcon name="cross-small" :height="10" :width="10" />
              </button>
            </div>
            <YButton
              v-permission-disabled="PROJECTS_PERMISSIONS.create"
              class="project-modal__action project-modal__action--compact"
              data-tour-id="ModalProject-Button-DobavitTeg-2"
              size="little"
              type="outline"
              :data-testid="`${props.dataTestid}-AddTagBtn`"
              @click="openCreateTag"
            >
              <template #left-icon>
                <YIcon name="plus" :height="16" :width="16" />
              </template>
              <span>Добавить тег</span>
            </YButton>
          </div>
        </div>

        <!-- Атрибуты задач -->
        <div
          class="short-information__category project-modal__attributes"
          data-tour-id="ModalProject-Attributes"
        >
          <h4 class="short-information__category-title">Атрибуты</h4>
          <div
            v-for="definition in state.form.taskAttributeDefinitions"
            :key="definition.id"
            class="project-modal__attribute-row"
          >
            <YBaseFilter
              v-model="definition.type"
              class="project-modal__attribute-type"
              data-tour-id="ModalProject-AttributeType"
              default-option="Не выбрано"
              title="Атрибут:"
              is-use-anchor
              :data-testid="`${props.dataTestid}-AttributeType-${definition.id}`"
              :options="taskAttributeTypeOptions"
            />
            <YInput
              v-model="definition.name"
              class="minor project-modal__attribute-name"
              data-tour-id="ModalProject-AttributeName"
              maxlength="100"
              placeholder="Введите наименование"
              hide-clear-button
              :data-testid="`${props.dataTestid}-AttributeName-${definition.id}`"
            />
            <button
              v-permission-disabled="taskAttributePermission"
              class="project-modal__attribute-remove"
              data-tour-id="ModalProject-RemoveAttribute"
              type="button"
              :aria-label="`Удалить атрибут ${definition.name}`"
              @click="removeTaskAttribute(definition.id)"
            >
              <YIcon name="cross-small" :height="16" :width="16" />
            </button>
          </div>

          <div class="project-modal__tags">
            <YButton
              v-permission-disabled="taskAttributePermission"
              class="project-modal__action project-modal__action--compact"
              data-tour-id="ModalProject-AddAttribute"
              size="little"
              type="outline"
              :data-testid="`${props.dataTestid}-AddAttributeBtn`"
              @click="addTaskAttribute"
            >
              <template #left-icon>
                <YIcon name="plus" :height="16" :width="16" />
              </template>
              <span>Добавить атрибут</span>
            </YButton>
          </div>
        </div>

        <!-- Описание проекта -->
        <div
          class="short-information__category"
          data-tour-id="ModalProject-Description"
        >
          <h4 class="short-information__category-title">Описание проекта</h4>
          <YTextarea
            v-model="state.form.description"
            class="project-modal__description"
            maxlength="500"
            placeholder="Введите описание проекта"
            type="minor"
            :data-testid="`${props.dataTestid}-DescriptionTextarea`"
          />
        </div>

        <YAccordion
          class="project-modal__settings"
          :data-testid="`${props.dataTestid}-Permissions`"
          :open="state.permissionsOpen"
          @toggle="loadPermissionColumns"
        >
          <template #summary>
            <span
              class="project-modal__settings-title"
              data-tour-id="ModalProject-Permissions"
              >Разрешения для проекта</span
            >
          </template>
          <div class="project-modal__settings-content">
            <div
              class="short-information__category"
              data-tour-id="ModalProject-PermissionBoards"
            >
              <h4 class="short-information__category-title">Доски</h4>
              <YBaseFilter
                aria-label="Доски"
                default-option="Все доски"
                title=""
                is-use-anchor
                :data-testid="`${props.dataTestid}-PermissionBoards`"
                :disabled="permissionColumnsLoading"
                :is-posible-to-clear="false"
                :model-value="
                  permissionBoardId == null ? 'all' : String(permissionBoardId)
                "
                :options="permissionBoardOptions"
                @update:model-value="selectPermissionBoard"
              />
              <template v-if="permissionBoardId != null">
                <YButton
                  v-if="hasBoardPermissionRules"
                  class="project-modal__permission-reset"
                  data-tour-id="ModalProject-ResetBoardPermissions"
                  size="little"
                  type="outline"
                  :data-testid="`${props.dataTestid}-ResetBoardPermissions`"
                  @click="resetBoardPermissions"
                >
                  Использовать правила проекта
                </YButton>
                <p v-else class="project-modal__permission-note">
                  Действуют правила проекта. Изменения здесь затронут только
                  выбранную доску.
                </p>
              </template>
            </div>
            <ProjectTaskPermissionSettings
              v-model="permissionEditor"
              :columns="permissionColumns"
              :data-testid="`${props.dataTestid}-TaskPermissions`"
              :loading="permissionColumnsLoading"
              :users="permissionUsers"
            />
            <p v-if="permissionColumnsFailed" role="status">
              Не удалось загрузить доски и колонки. Сверните и снова откройте
              разрешения.
            </p>
          </div>
        </YAccordion>

        <YAccordion
          class="project-modal__settings"
          :data-testid="`${props.dataTestid}-Settings`"
          @toggle="handleSettingsToggle"
        >
          <template #summary>
            <span
              class="project-modal__settings-title"
              data-tour-id="ModalProject-Settings"
              :data-testid="`${props.dataTestid}-SettingsToggle`"
            >
              Дополнительные настройки
            </span>
          </template>
          <div class="project-modal__settings-content">
            <div
              class="short-information__category"
              data-tour-id="ModalProject-Prefix"
            >
              <h4 class="short-information__category-title">Ключ проекта</h4>
              <YInput
                v-model="state.form.prefix"
                class="minor"
                disabled
                hide-clear-button
                :data-testid="`${props.dataTestid}-PrefixInput`"
              />
            </div>
            <div
              class="short-information__category"
              data-tour-id="ModalProject-ShowInProduction"
            >
              <h4 class="short-information__category-title">
                Отображать на производстве
              </h4>
              <YBaseFilter
                default-option="Нет"
                title=""
                is-use-anchor
                :data-testid="`${props.dataTestid}-ShowInProduction`"
                :is-posible-to-clear="false"
                :model-value="state.form.showInProduction ? 'yes' : 'no'"
                :options="[
                  { key: 'yes', value: 'Да' },
                  { key: 'no', value: 'Нет' }
                ]"
                @update:model-value="
                  value => (state.form.showInProduction = value === 'yes')
                "
              />
            </div>
            <div
              v-if="state.form.showInProduction"
              class="short-information__category"
              data-tour-id="ModalProject-ProductionColumns"
            >
              <h4 class="short-information__category-title">
                Колонки «В работе» для производства
              </h4>
              <YBaseFilter
                aria-label="Выберите колонки для производства"
                default-option="По статусу «В работе»"
                title=""
                is-search
                is-show-mini-options
                is-use-anchor
                :data-testid="`${props.dataTestid}-ProductionColumns`"
                :disabled="
                  !props.project ||
                  permissionColumnsLoading ||
                  permissionColumnsFailed
                "
                :model-value="
                  state.form.productionInProgressColumnIds.map(String)
                "
                :options="allProjectColumns"
                @update:model-value="setProductionColumns"
              />
              <p v-if="permissionColumnsFailed" role="status">
                Не удалось загрузить колонки проекта.
              </p>
            </div>
          </div>
        </YAccordion>
      </section>
    </template>

    <template #bottom>
      <div class="project-modal__buttons">
        <div class="project-modal__buttons-left">
          <YButton
            class="project-modal__action"
            data-tour-id="ModalProject-Button-Otmenit-3"
            type="outline"
            :data-testid="`${props.dataTestid}-CancelBtn`"
            @click="handleCancel"
          >
            <span>Отменить</span>
          </YButton>

          <YButton
            v-permission-disabled="{
              resource: 'general.projects',
              action: isEditMode ? 'update' : 'create'
            }"
            class="project-modal__action"
            :data-testid="`${props.dataTestid}-SaveBtn`"
            :data-tour-id="
              isEditMode
                ? 'ModalProject-Button-Sohranit-4'
                : 'ModalProject-Create'
            "
            :disabled="isSaveDisabled"
            @click="handleSave"
          >
            <span>{{ isEditMode ? 'Сохранить' : 'Создать' }}</span>
          </YButton>
        </div>

        <YButton
          v-if="isEditMode"
          v-permission-disabled="{
            resource: 'general.projects',
            action: 'archive'
          }"
          class="project-modal__action project-modal__buttons-archive"
          data-tour-id="ModalProject-Button-VArhiv-5"
          type="outline"
          :data-testid="`${props.dataTestid}-ArchiveBtn`"
          :disabled="props.isSaving || !canManageProject"
          :title="
            canManageProject
              ? undefined
              : 'Перенести проект в архив может только его администратор'
          "
          @click="state.isConfirmOpen = true"
        >
          <template #left-icon>
            <YIcon name="archive" :height="16" :width="16" />
          </template>
          <span>Архив</span>
        </YButton>
      </div>

      <ModalConfirm
        data-testid="ProjectModal-ConfirmArchive"
        :open="state.isConfirmOpen"
        @unmount-close="state.isConfirmOpen = false"
        @unmount-confirm="handleArchive"
      >
        <template #title>Архив</template>
        Вы уверены, что хотите перенести проект «{{ state.form.name }}» в архив?
      </ModalConfirm>

      <!-- Модалка тега -->
      <ModalTag
        :open="state.isTagModalOpen"
        :tag="state.editingTag"
        @unmount-close="state.isTagModalOpen = false"
        @unmount-delete="handleDeleteTagFromModal"
        @unmount-save="handleSaveTag"
      />

      <!-- Подтверждение удаления тега -->
      <ModalConfirm
        data-testid="ProjectModal-ConfirmDeleteTag"
        :open="state.isTagConfirmOpen"
        @unmount-close="state.isTagConfirmOpen = false"
        @unmount-confirm="handleDeleteTag"
      >
        <template #title>Удаление тега</template>
        Вы уверены, что хотите удалить тег «{{ state.deletingTag?.label }}»?
      </ModalConfirm>
    </template>
  </ModalRight>
</template>

<script setup lang="ts">
import { useTour } from '@/extensions/use-tour';
import { usePageTitle } from '@/extensions/use-page-title';
import type { TourStep } from '@/stores/onboarding';
import { modalProjectEditTour } from './modal-project-edit.tour';
import { modalProjectTour } from './modal-project.tour';
import { computed, reactive, ref, useId, watch } from 'vue';
import { isEqual } from 'lodash';
import { Badges as YBadges } from '@pksep/yui';
import ModalRight from '@/UI/ModalRight.vue';
import ModalConfirm from '@/UI/ModalConfirm.vue';
import ModalTag from './ModalTag.vue';
import BoardUserFilter from './BoardUserFilter.vue';
import ProjectTaskPermissionSettings from './ProjectTaskPermissionSettings.vue';
import useBoardApi from '@/api/board';
import type {
  IProjectBoardColumnCatalog,
  IProjectTaskPermissions,
  ITaskPermissionRules
} from './interface/project-task-permissions';
import {
  normalizeProjectTaskPermissions,
  normalizeTaskPermissionRules,
  permissionRulesForBoardEditor,
  restrictTaskPermissionMembers
} from './utils/project-task-permissions';
import type { ITagForm } from './ModalTag.vue';
import { useAuthStore } from '@/stores/auth';
import { usePermissionsStore } from '@/stores/permissions';
import { PROJECTS_PERMISSIONS } from '@/utils/permissions/permission-policies';
import type { IBoardUserOption } from '@/stores/interface/task-board-projects';
import { useTaskBoardProjectsStore } from '@/stores/task-board-projects';
import { generateProjectPrefix } from '@/utils/project-prefix';
import { getTaskTagBadgeType } from './utils/tag-colors';
import type {
  ITaskAttributeDefinition,
  TTaskAttributeType
} from '@/views/TaskBoard/interface/task-attribute';

export interface TagItem {
  value: string;
  label: string;
  color: string;
  bg: string;
  description: string;
}

export interface IProjectModalProps {
  open: boolean;
  isSaving?: boolean;
  dataTestid?: string;
  usersOptions?: IBoardUserOption[];
  project?: {
    id: number;
    createdById: number;
    title: string;
    prefix: string;
    description: string;
    membersIds: string[];
    createdAt: string;
    tags?: TagItem[];
    taskPermissions?: IProjectTaskPermissions | null;
    showInProduction?: boolean;
    productionInProgressColumnIds?: number[];
    taskAttributeDefinitions?: ITaskAttributeDefinition[];
  } | null;
}

const props = withDefaults(defineProps<IProjectModalProps>(), {
  dataTestid: 'ProjectModal',
  isSaving: false,
  project: null,
  usersOptions: () => []
});

const emit = defineEmits<{
  (e: 'unmount-close'): void;
  (
    e: 'unmount-save',
    form: {
      name: string;
      prefix: string;
      description: string;
      membersIds: string[];
      tags: TagItem[];
      taskPermissions: IProjectTaskPermissions | null;
      showInProduction: boolean;
      productionInProgressColumnIds: number[];
      taskAttributeDefinitions: ITaskAttributeDefinition[];
    }
  ): void;
  (e: 'unmount-delete', id: number): void;
}>();

const isEditMode = computed(() => !!props.project);
/** Удаление сохранённого тега является архивированием, локального — отменой создания. */
const tagArchivePermission = computed(() =>
  isEditMode.value ? PROJECTS_PERMISSIONS.archive : PROJECTS_PERMISSIONS.create
);
/** Выбирает разрешение для изменения атрибутов в зависимости от режима формы. */
const taskAttributePermission = computed(() =>
  isEditMode.value ? PROJECTS_PERMISSIONS.update : PROJECTS_PERMISSIONS.create
);

const authStore = useAuthStore();

const projectsStore = useTaskBoardProjectsStore();

const permissionsStore = usePermissionsStore();

const canManageProject = computed((): boolean => {
  if (!props.project) return true;

  return (
    !!projectsStore.currentBoardUserId &&
    Number(projectsStore.currentBoardUserId) ===
      Number(props.project.createdById)
  );
});

const adminName = computed((): string => {
  if (!props.project) return `${authStore.getAuth?.login || 'Вы'} (Вы)`;

  const creator = props.usersOptions.find(
    user => Number(user.key) === Number(props.project?.createdById)
  );
  const name = creator?.value || `Пользователь №${props.project.createdById}`;

  return canManageProject.value ? `${name} (Вы)` : name;
});

const createdDate = computed(() => {
  if (props.project?.createdAt) {
    const d = new Date(props.project.createdAt);
    return d.toLocaleDateString('ru-RU');
  }
  return new Date().toLocaleDateString('ru-RU');
});

const state = reactive({
  permissionsOpen: false,
  isConfirmOpen: false,
  isTagModalOpen: false,
  isTagConfirmOpen: false,
  editingTag: null as ITagForm | null,
  deletingTag: null as TagItem | null,
  form: {
    name: '',
    prefix: '',
    description: '',
    membersIds: [String(authStore.getAuth?.id || '1')] as string[],
    tags: [] as TagItem[],
    taskPermissions: null as IProjectTaskPermissions | null,
    showInProduction: false,
    productionInProgressColumnIds: [] as number[],
    taskAttributeDefinitions: [] as ITaskAttributeDefinition[]
  }
});

const api = useBoardApi();
const permissionBoards = ref<IProjectBoardColumnCatalog[]>([]);
const permissionBoardId = ref<number | null>(null);
const permissionColumnsLoading = ref(false);
const permissionColumnsFailed = ref(false);
let permissionColumnRequest = 0;
let permissionCatalogProjectId: number | null = null;

const permissionBoardOptions = computed(() => [
  { key: 'all', value: 'Все доски' },
  ...permissionBoards.value.map(board => ({
    key: String(board.id),
    value: board.title
  }))
]);

const allProjectColumns = computed(() =>
  permissionBoards.value.flatMap(board =>
    board.columns.map(column => ({
      key: String(column.id),
      value: `${column.title} · ${board.title}`
    }))
  )
);

const permissionColumns = computed(() =>
  permissionBoardId.value == null
    ? allProjectColumns.value
    : (
        permissionBoards.value.find(
          board => board.id === permissionBoardId.value
        )?.columns ?? []
      ).map(column => ({ key: String(column.id), value: column.title }))
);

const selectedBoardPermissionRules = computed(() =>
  state.form.taskPermissions?.boards?.find(
    board => board.boardId === permissionBoardId.value
  )
);

const hasBoardPermissionRules = computed(
  (): boolean => selectedBoardPermissionRules.value != null
);

const permissionEditor = computed<ITaskPermissionRules | null>({
  get(): ITaskPermissionRules | null {
    if (permissionBoardId.value == null)
      return normalizeTaskPermissionRules(state.form.taskPermissions);
    if (selectedBoardPermissionRules.value)
      return normalizeTaskPermissionRules(selectedBoardPermissionRules.value);

    const columnIds = new Set(
      permissionColumns.value.map(option => Number(option.key))
    );

    return permissionRulesForBoardEditor(state.form.taskPermissions, columnIds);
  },
  set(rules: ITaskPermissionRules | null): void {
    const boardId = permissionBoardId.value;
    const boards = state.form.taskPermissions?.boards ?? [];
    if (boardId == null) {
      state.form.taskPermissions = normalizeProjectTaskPermissions({
        ...rules,
        boards
      });
      return;
    }
    if (
      !hasBoardPermissionRules.value &&
      isEqual(rules, permissionEditor.value)
    )
      return;

    state.form.taskPermissions = normalizeProjectTaskPermissions({
      ...state.form.taskPermissions,
      boards: [
        ...boards.filter(board => board.boardId !== boardId),
        { ...rules, boardId }
      ].sort((left, right) => left.boardId - right.boardId)
    });
  }
});

/** Переключает область редактирования, не сбрасывая черновики правил. */
function selectPermissionBoard(value: string | string[]): void {
  const boardId = Number(value);

  permissionBoardId.value = permissionBoards.value.some(
    board => board.id === boardId
  )
    ? boardId
    : null;
}

/** Снимает исключение: доска снова применяет общие правила. */
function resetBoardPermissions(): void {
  const permissions = state.form.taskPermissions;
  if (!permissions?.boards) return;

  state.form.taskPermissions = normalizeProjectTaskPermissions({
    ...permissions,
    boards: permissions.boards.filter(
      board => board.boardId !== permissionBoardId.value
    )
  });
}

const permissionUsers = computed(() => {
  const members = new Set(state.form.membersIds);
  if (projectsStore.currentBoardUserId)
    members.add(projectsStore.currentBoardUserId);

  const users = props.usersOptions.filter(user => members.delete(user.key));

  return [
    ...users,
    ...Array.from(members, key => ({
      key,
      value: `Пользователь №${key}`
    }))
  ];
});

/** Загружает только колонки редактируемого проекта при раскрытии настроек. */
async function loadPermissionColumns(event: Event): Promise<void> {
  if (!(event.target instanceof HTMLDetailsElement) || !props.open) return;
  state.permissionsOpen = event.target.open;
  if (event.target.open) await loadProjectColumns();
}

/** При раскрытии дополнительных настроек используется тот же каталог досок. */
function handleSettingsToggle(event: Event): void {
  if (event.target instanceof HTMLDetailsElement && event.target.open)
    void loadProjectColumns();
}

/** Хранит выбранные колонки в стабильном порядке независимо от порядка кликов. */
function setProductionColumns(value: string | string[]): void {
  const keys = Array.isArray(value) ? value : [value];
  state.form.productionInProgressColumnIds = [
    ...new Set(keys.filter(Boolean).map(Number))
  ].sort((a, b) => a - b);
}

/** Загружает каталог один раз на открытие проекта и отбрасывает устаревший ответ. */
async function loadProjectColumns(): Promise<void> {
  const projectId = props.project?.id;
  if (
    !props.open ||
    !projectId ||
    permissionColumnsLoading.value ||
    permissionCatalogProjectId === projectId
  )
    return;

  const request = ++permissionColumnRequest;
  permissionColumnsLoading.value = true;
  permissionColumnsFailed.value = false;
  try {
    const result = await api.fetchProjectBoardsWithColumnTitles(projectId);
    if (request !== permissionColumnRequest) return;
    if (!result.ok || !Array.isArray(result.data))
      throw new Error('Не удалось загрузить колонки');

    permissionBoards.value = result.data;
    permissionCatalogProjectId = projectId;
  } catch {
    if (request === permissionColumnRequest)
      permissionColumnsFailed.value = true;
  } finally {
    if (request === permissionColumnRequest)
      permissionColumnsLoading.value = false;
  }
}

usePageTitle(() =>
  props.open ? state.form.name || props.project?.title || 'Новый проект' : null
);

const taskAttributeTypeOptions: Array<{
  key: TTaskAttributeType;
  value: string;
}> = [
  { key: 'boolean', value: 'Булево значение' },
  { key: 'participants', value: 'Выбор участников' },
  { key: 'date', value: 'Выбор даты' },
  { key: 'text', value: 'Текстовое поле' },
  { key: 'number', value: 'Числовое поле' }
];

/** Запрещает сохранение незаполненных атрибутов и повторяющихся названий. */
const hasInvalidTaskAttributes = computed((): boolean => {
  // Пробелы и регистр не делают названия разными для серверной проверки.
  const names = state.form.taskAttributeDefinitions.map(definition =>
    definition.name.trim().toLocaleLowerCase('ru')
  );

  return (
    names.some(name => !name) ||
    new Set(names).size !== names.length ||
    state.form.taskAttributeDefinitions.some(definition => !definition.type)
  );
});

/** Сравнивает сохраняемые данные тегов независимо от порядка и фона бейджа. */
const getComparableProjectTags = (tags: TagItem[]): Omit<TagItem, 'bg'>[] => {
  // Фон используется только в интерфейсе и не отправляется в API тегов.
  return tags
    .map(tag => ({
      value: tag.value,
      label: tag.label,
      color: tag.color,
      description: tag.description || ''
    }))
    .sort((left, right) => left.value.localeCompare(right.value));
};

/** Определяет изменения всех редактируемых полей относительно сохранённого проекта. */
const hasProjectChanges = computed((): boolean => {
  const project = props.project;

  // У нового проекта ещё нет сохранённой версии для сравнения.
  if (!project) return true;

  return (
    state.form.name !== project.title ||
    state.form.description !== project.description ||
    !isEqual(
      state.form.taskPermissions,
      normalizeProjectTaskPermissions(project.taskPermissions)
    ) ||
    state.form.showInProduction !== (project.showInProduction === true) ||
    !isEqual(
      state.form.productionInProgressColumnIds,
      [...(project.productionInProgressColumnIds ?? [])].sort((a, b) => a - b)
    ) ||
    // Порядок выбора участников не изменяет состав проекта.
    !isEqual(
      [...state.form.membersIds].sort(),
      [...project.membersIds].sort()
    ) ||
    !isEqual(
      getComparableProjectTags(state.form.tags),
      getComparableProjectTags(project.tags || [])
    ) ||
    // Сервер обрезает пробелы в названиях, сохраняя порядок атрибутов.
    !isEqual(
      state.form.taskAttributeDefinitions.map(definition => ({
        ...definition,
        name: definition.name.trim()
      })),
      (project.taskAttributeDefinitions || []).map(definition => ({
        ...definition,
        name: definition.name.trim()
      }))
    )
  );
});

/** Объединяет обязательность полей, наличие изменений и существующие ограничения. */
const isSaveDisabled = computed((): boolean => {
  // Название из пробелов считается пустым; необязательные поля не блокируют форму.
  return (
    props.isSaving ||
    !canManageProject.value ||
    !state.form.name.trim() ||
    hasInvalidTaskAttributes.value ||
    !hasProjectChanges.value
  );
});

watch(
  () => props.open,
  () => {
    permissionColumnRequest += 1;
    state.permissionsOpen = false;
    permissionCatalogProjectId = null;
    permissionBoards.value = [];
    permissionBoardId.value = null;
    permissionColumnsLoading.value = false;
    permissionColumnsFailed.value = false;
    if (props.open) {
      if (props.project) {
        state.form.name = props.project.title;
        state.form.taskPermissions = normalizeProjectTaskPermissions(
          props.project.taskPermissions
        );
        state.form.showInProduction = props.project.showInProduction === true;
        state.form.productionInProgressColumnIds = [
          ...(props.project.productionInProgressColumnIds ?? [])
        ].sort((a, b) => a - b);
        state.form.prefix = props.project.prefix || '';
        state.form.description = props.project.description;
        state.form.membersIds = [...props.project.membersIds];
        state.form.tags = props.project.tags ? [...props.project.tags] : [];
        state.form.taskAttributeDefinitions = (
          props.project.taskAttributeDefinitions || []
        ).map(definition => ({ ...definition }));
      } else {
        state.form.name = '';
        state.form.taskPermissions = null;
        state.form.showInProduction = false;
        state.form.productionInProgressColumnIds = [];
        state.form.prefix = generateProjectPrefix('');
        state.form.description = '';
        state.form.membersIds = ['1'];
        state.form.tags = [];
        state.form.taskAttributeDefinitions = [];
      }
    }
  }
);

watch(
  () => state.form.membersIds,
  (ids): void => {
    const permissions = state.form.taskPermissions;
    if (!permissions) return;
    const members = new Set(ids);
    if (projectsStore.currentBoardUserId)
      members.add(projectsStore.currentBoardUserId);
    const updated = restrictTaskPermissionMembers(permissions, members);
    if (!isEqual(updated, permissions)) {
      state.form.taskPermissions = updated;
    }
  },
  { deep: true }
);

watch(
  () => state.form.name,
  name => {
    if (!isEditMode.value) {
      state.form.prefix = generateProjectPrefix(name);
    }
  }
);

const handleCancel = (): void => {
  if (props.isSaving) return;
  emit('unmount-close');
};

/** Отправляет форму только при тех же условиях, что разрешают нажатие кнопки. */
const handleSave = (): void => {
  // Защита обработчика сохраняется и при вызове без нажатия кнопки.
  if (isSaveDisabled.value) return;

  emit('unmount-save', { ...state.form });
};

/** Добавляет локальное определение атрибута до общего сохранения проекта. */
const addTaskAttribute = (): void => {
  const suffix = Math.random().toString(36).slice(2, 8);
  state.form.taskAttributeDefinitions.push({
    id: `attribute-${Date.now()}-${suffix}`,
    name: '',
    type: 'text'
  });
};

/** Удаляет определение из формы; значения старых задач остаются архивными данными. */
const removeTaskAttribute = (attributeId: string): void => {
  state.form.taskAttributeDefinitions =
    state.form.taskAttributeDefinitions.filter(
      definition => definition.id !== attributeId
    );
};

const handleArchive = (): void => {
  if (props.isSaving || !canManageProject.value) return;
  state.isConfirmOpen = false;
  if (props.project) {
    emit('unmount-delete', props.project.id);
  }
};

/* === Теги === */
const TAG_COLOR_BG_MAP: Record<string, string> = {
  'var(--neutral-text, var(--text-secondary))': '#E8E8E8',
  'var(--tag-pink, #FE3A8B)': '#FFE0EB',
  'var(--tag-purple, #793AFF)': '#EDE5FF',
  'var(--text-brand, #548CF6)': '#DBE4FF',
  'var(--tag-blue, #3AD8FF)': '#D4F4F9',
  'var(--semantic-success, #0FBE3F)': '#D8F2DA',
  'var(--tag-orange, #FFCC00)': '#FFF3BF',
  'var(--semantic-error, #FF6868)': '#FFE0E0',
  'var(--neutral-textLight, var(--text-disabled))': '#F0F0F0',
  'var(--tag-pinkLight, #FEDAE9)': '#FFF0F5',
  'var(--tag-purpleLight, #D8C8FF)': '#F3EAFF',
  'var(--surface-overlay, #D6E4FF)': '#E8EEFF',
  'var(--tag-blueLight, #C8F8FF)': '#E8FDFF',
  'var(--table-green, #D8F2DA)': '#EAFBEC',
  'var(--table-avaActive, #FFEBC1)': '#FFF8E8',
  'var(--table-banActive, #FFD3CA)': '#FFF0EC'
};

const openCreateTag = () => {
  state.editingTag = null;
  state.isTagModalOpen = true;
};

const openEditTag = (tag: TagItem) => {
  state.editingTag = {
    value: tag.value,
    label: tag.label,
    color: tag.color,
    description: tag.description
  };
  state.isTagModalOpen = true;
};

const handleSaveTag = (form: ITagForm) => {
  // Проверка дубликата по названию (исключая текущий тег при редактировании)
  const duplicate = state.form.tags.find(
    t =>
      t.label.trim().toLowerCase() === form.label.trim().toLowerCase() &&
      t.value !== form.value
  );
  if (duplicate) return;

  state.isTagModalOpen = false;
  const bg = TAG_COLOR_BG_MAP[form.color] ?? '#E8EEFF';
  const tagItem: TagItem = {
    value: form.value,
    label: form.label,
    color: form.color,
    bg,
    description: form.description
  };
  const idx = state.form.tags.findIndex(t => t.value === form.value);
  if (idx >= 0) {
    state.form.tags.splice(idx, 1, tagItem);
  } else {
    state.form.tags.push(tagItem);
  }
};

const confirmDeleteTag = (tag: TagItem) => {
  state.deletingTag = tag;
  state.isTagConfirmOpen = true;
};

const handleDeleteTag = () => {
  state.isTagConfirmOpen = false;
  if (state.deletingTag) {
    state.form.tags = state.form.tags.filter(
      t => t.value !== state.deletingTag!.value
    );
    state.deletingTag = null;
  }
};

const handleDeleteTagFromModal = (value: string) => {
  state.isTagModalOpen = false;
  state.form.tags = state.form.tags.filter(t => t.value !== value);
};

/** Подбирает шаги по режиму и раскрытым разделам открытого окна. */
function getProjectTourSteps(): TourStep[] {
  const steps = isEditMode.value ? modalProjectEditTour : modalProjectTour;
  const root = isEditMode.value
    ? '[data-tour-id="ModalProject-Edit"]'
    : '[data-tour-id="ModalProject-Main"]';

  return steps.flatMap(step => {
    // У страницы проектов и доски может быть по одному экземпляру формы.
    const element =
      step.attachTo.element === root
        ? root
        : `${root} ${step.attachTo.element}`;
    const target = document.querySelector(element);
    const collapsed = target?.closest('details:not([open])');

    // У закрытого раздела виден только заголовок; поля остаются в DOM.
    if (
      !target ||
      (collapsed && !collapsed.firstElementChild?.contains(target))
    )
      return [];

    return [{ ...step, attachTo: { element } }];
  });
}

const { startThisTour } = useTour(
  `modal-project-tour-${useId()}`,
  getProjectTourSteps
);
</script>

<style scoped>
@import url('@/assets/style/short-information.css');

.project-modal {
  --modal-right-horizontal-padding: 18px;
  --modal-right-vertical-padding: 30px;
  width: min(562px, 100vw);
  max-width: 100vw;
  overflow: hidden;
}

.project-modal.modal-yui-kit {
  border-radius: 0;
}

.project-modal :deep(.modal-yui-kit__modal-content) {
  width: 100%;
  min-width: 0;
  max-width: 100%;
}

.project-modal :deep(.modal-right__content_with-bottom) {
  box-sizing: border-box;
  height: 100dvh;
  gap: 20px;
  padding-top: 40px;
}

/* Прокручивается форма; действия остаются доступны внизу окна. */
.project-modal :deep(.modal-right__main_with-bottom) {
  flex: 1;
  min-height: 0;
  padding-bottom: 0;
  overflow-y: auto;
}

.project-modal :deep(.modal-right__header) {
  flex-shrink: 0;
  gap: 8px;
  min-height: 24px;
}

.project-modal :deep(.base-title__title) {
  font-weight: 700;
  line-height: 24px;
}

.project-modal :deep(.base-title__icon) {
  width: 20px;
  height: 20px;
}

.project-modal :deep(.modal-right__button) {
  flex-shrink: 0;
  justify-content: center;
  width: 24px;
  min-height: 24px;
  height: 24px;
  padding: 0;
}

.project-modal :deep(.modal-right__button .icon-yui-kit) {
  width: 16px;
  height: 16px;
}

.project-modal :deep(.modal-right__bottom) {
  position: static;
  flex-shrink: 0;
  box-sizing: border-box;
  padding: 15px;
  border: 0;
  border-radius: 0;
  background: var(--surface-main-modal);
  box-shadow: none;
}

.project-modal .short-information {
  gap: 20px;
}

.project-modal__metadata {
  display: grid;
  gap: 15px;
}

.project-modal .short-information__information {
  grid-template-columns: auto minmax(0, 1fr);
  margin-top: 0;
  line-height: 22px;
}

.project-modal .short-information__category {
  min-width: 0;
  gap: 10px;
}

.project-modal .short-information__category-title {
  line-height: 22px;
}

.project-modal__filter {
  --options-max-height: 280px;
  justify-self: start;
}

.project-modal__buttons {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 46px;
}

.project-modal__buttons-left {
  display: flex;
  gap: 20px;
}

.project-modal__buttons :deep(.button-yui-kit) {
  min-width: 94px;
  height: 50px;
  font-size: 14px;
  line-height: 20px;
}

/* Иконка и строка текста центрируются как единая группа. */
.project-modal__action.button-yui-kit {
  align-items: center;
  justify-content: center;
  text-align: center;
}

.project-modal__action :deep(.icon-yui-kit) {
  flex-shrink: 0;
}

.project-modal__buttons-left :deep(.primary-yui-kit) {
  min-width: 100px;
}

:deep(fieldset.input-yui-kit input.input-yui-kit__input) {
  font-size: 14px;
  line-height: 20px;
}

/* Фон minor-полей берётся из текущей темы без изменения общей библиотеки. */
.project-modal__name.input-yui-kit,
.project-modal__attribute-name.input-yui-kit,
.project-modal__description.input-yui-kit {
  background-color: var(--surface-input-secondary);
}

.project-modal__name.input-yui-kit,
.project-modal__attribute-name.input-yui-kit {
  height: 44px;
}

.project-modal__name :deep(input.input-yui-kit__input),
.project-modal__attribute-name :deep(input.input-yui-kit__input) {
  box-sizing: border-box;
  height: 100%;
  padding: 12px 15px;
}

.project-modal__filter :deep(.filter__header) {
  box-sizing: border-box;
  height: 44px;
  min-height: 44px;
  padding-block: 0;
}

.project-modal__description.input-yui-kit {
  height: auto;
}

/* Описание остаётся многострочным с фиксированной высотой. */
.project-modal__description :deep(textarea.input-yui-kit__input) {
  min-height: 120px;
  height: 120px;
  width: 100%;
  box-sizing: border-box;
  resize: none;
  border: 0;
  border-radius: 5px;
  font-size: 14px;
  line-height: 20px;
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

/* === Теги === */
.project-modal__tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
}

.project-modal__tag {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 3px;
  border-radius: 5px;
  cursor: pointer;
  transition: opacity 0.15s;
}

.project-modal__tag:hover {
  opacity: 0.85;
}

.project-modal__tag-label {
  white-space: nowrap;
}

/* Штатный choosed сохраняет фон и место крестика; отдельная кнопка проверяет право удаления. */
.project-modal__tag-label :deep(.close-icon) {
  visibility: hidden;
}

.project-modal__tag-remove {
  --width: 10px;
  position: absolute;
  right: 3px;
  top: 50%;
  transform: translateY(-50%);
  width: var(--width);
  height: var(--width);
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  background: transparent;
  color: var(--text-secondary, var(--text-secondary));
  cursor: pointer;
  padding: 0;
  font-size: 10px;
  transition: all 0.2s ease;
}

.project-modal__tag-remove:hover {
  color: var(--text-brand, #3b82f6);
}

.project-modal__action--compact {
  min-height: 30px;
  padding: 4px 8px;
  font-size: 14px;
  font-weight: 400;
  line-height: 20px;
}

/* === Атрибуты задач === */
.project-modal__attribute-row {
  display: grid;
  grid-template-columns: minmax(0, 170px) minmax(0, 1fr) 24px;
  align-items: center;
  gap: 8px;
}

.project-modal__attribute-name {
  min-width: 0;
  width: 100%;
}

.project-modal__attribute-type {
  --width: 100%;
  box-sizing: border-box;
  min-width: 0;
  width: 100%;
}

.project-modal__attribute-type :deep(.filter__header) {
  width: 100%;
  max-width: 100%;
  box-sizing: border-box;
  height: 44px;
  min-height: 44px;
  padding-block: 0;
}

.project-modal__attribute-type :deep(.filter__options) {
  width: 200px;
  min-width: 200px;
  max-width: 200px;
}

.project-modal__attribute-remove {
  width: 24px;
  height: 24px;
  border: 0;
  background: transparent;
  color: var(--text-secondary);
  cursor: pointer;
  display: grid;
  place-items: center;
  padding: 0;
}

.project-modal__attribute-remove:hover {
  color: var(--text-brand);
}

.project-modal__settings.accordion-yui-kit {
  --background: var(--surface-input-secondary);
}

.project-modal__settings :deep(.accordion-yui-kit__summary) {
  user-select: none;
}

.project-modal__settings-title {
  color: var(--text-primary);
}

.project-modal__permission-reset {
  justify-self: start;
}

.project-modal__permission-note {
  margin: 0;
  color: var(--text-secondary);
}

.project-modal__settings-content {
  display: grid;
  gap: 20px;
  padding-inline: var(--padding-left, 15px) var(--padding-right, 15px);
  color: var(--text-primary);
}

@media (max-width: 420px) {
  .project-modal {
    --modal-right-horizontal-padding: 16px;
  }

  .project-modal :deep(.modal-right__title) {
    --base-title-font-size: 18px;
  }

  .project-modal :deep(.modal-right__bottom) {
    padding-inline: 0;
  }

  .project-modal__buttons {
    justify-content: space-between;
    gap: 12px;
  }

  .project-modal__buttons-left {
    gap: 10px;
  }

  .project-modal__buttons :deep(.button-yui-kit) {
    min-width: 0;
    padding-inline: 10px;
  }

  .project-modal__attribute-row {
    grid-template-columns: minmax(0, 1fr) 24px;
  }

  .project-modal__attribute-type {
    grid-column: 1 / -1;
  }
}
</style>
