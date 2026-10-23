<template>
  <ModalRight
    class="project-modal short-information__modal"
    data-tour-id="ModalProject-Main"
    :data-testid="props.dataTestid"
    :open="
      props.open &&
      canManageProject &&
      (!isEditMode ||
        permissionsStore.canRequirement(PROJECTS_PERMISSIONS.update))
    "
    @unmount-close="handleCancel"
    @unmount-support="startThisTour"
  >
    <template #default>
      <section
        class="short-information"
        :data-testid="`${props.dataTestid}-Section`"
      >
        <h3 class="short-information__headings">
          {{ isEditMode ? 'Редактирование проекта' : 'Создание проекта' }}
        </h3>

        <!-- Администратор -->
        <div class="short-information__informations">
          <div class="short-information__information">
            <span class="short-information__information-title"
              >Администратор:</span
            >
            <span class="short-information__information-text">
              {{ adminName }}
            </span>
          </div>

          <!-- Дата создания -->
          <div class="short-information__information">
            <span class="short-information__information-title"
              >Дата создания:</span
            >
            <span class="short-information__information-text">
              {{ createdDate }}
            </span>
          </div>
        </div>
        <!-- Наименование -->
        <div class="short-information__category">
          <h4 class="short-information__category-title">Наименование:</h4>
          <YInput
            v-model="state.form.name"
            class="minor project-modal__name"
            data-tour-id="ModalProject-Field-Pole1-1"
            hide-clear-button
            :data-testid="`${props.dataTestid}-NameInput`"
            :placeholder="isEditMode ? '' : 'Введите наименование'"
          />
        </div>

        <!-- Ключ (префикс) -->
        <div class="short-information__category">
          <h4 class="short-information__category-title">Ключ проекта:</h4>
          <YInput
            v-model="state.form.prefix"
            class="minor"
            data-tour-id="ModalProject-Field-Pole2-2"
            disabled
            hide-clear-button
            :data-testid="`${props.dataTestid}-PrefixInput`"
          />
        </div>

        <!-- Участники -->
        <div class="short-information__category">
          <BoardUserFilter
            v-model="state.form.membersIds"
            class="project-modal__filter"
            data-tour-id="ModalProject-Filter-Uchastniki-1"
            default-option="Не выбран"
            title="Участники:"
            :data-testid="`${props.dataTestid}-MembersFilter`"
            :options="usersOptions"
          />
        </div>

        <!-- Теги -->
        <div class="short-information__category">
          <h4 class="short-information__category-title">Теги:</h4>
          <div class="project-modal__tags">
            <div
              v-for="tag in state.form.tags"
              :key="tag.value"
              class="project-modal__tag"
              :style="{ color: tag.color, backgroundColor: tag.bg }"
            >
              <span
                v-permission-disabled="PROJECTS_PERMISSIONS.update"
                class="project-modal__tag-label"
                @click="openEditTag(tag)"
                >{{ tag.label }}</span
              >
              <button
                v-permission-disabled="tagArchivePermission"
                class="project-modal__tag-remove"
                data-tour-id="ModalProject-Button-Element-1"
                :style="{ color: tag.color }"
                @click.stop="confirmDeleteTag(tag)"
              >
                ✕
              </button>
            </div>
            <button
              v-permission-disabled="PROJECTS_PERMISSIONS.create"
              class="project-modal__tag-add"
              data-tour-id="ModalProject-Button-DobavitTeg-2"
              :data-testid="`${props.dataTestid}-AddTagBtn`"
              @click="openCreateTag"
            >
              + Добавить тег
            </button>
          </div>
        </div>

        <div class="short-information__category">
          <h4 class="short-information__category-title">
            Атрибуты можно менять только владельцу
          </h4>
          <YBaseFilter
            default-option="Да"
            title=""
            is-use-anchor
            :data-testid="`${props.dataTestid}-AttributesOwnerOnly`"
            :is-posible-to-clear="false"
            :model-value="state.form.attributesOwnerOnly ? 'yes' : 'no'"
            :options="[
              { key: 'yes', value: 'Да' },
              { key: 'no', value: 'Нет' }
            ]"
            @update:model-value="
              value => (state.form.attributesOwnerOnly = value !== 'no')
            "
          />
        </div>

        <!-- Атрибуты задач -->
        <div class="short-information__category project-modal__attributes">
          <h4 class="short-information__category-title">Атрибуты:</h4>
          <div
            v-for="definition in state.form.taskAttributeDefinitions"
            :key="definition.id"
            class="project-modal__attribute-row"
          >
            <YInput
              v-model="definition.name"
              class="minor project-modal__attribute-name"
              maxlength="100"
              placeholder="Название атрибута"
              hide-clear-button
              :data-testid="`${props.dataTestid}-AttributeName-${definition.id}`"
            />
            <YBaseFilter
              v-model="definition.type"
              class="project-modal__attribute-type"
              default-option="Тип атрибута"
              title=""
              is-use-anchor
              :data-testid="`${props.dataTestid}-AttributeType-${definition.id}`"
              :options="taskAttributeTypeOptions"
            />
            <button
              v-permission-disabled="taskAttributePermission"
              class="project-modal__attribute-remove"
              type="button"
              :aria-label="`Удалить атрибут ${definition.name}`"
              @click="removeTaskAttribute(definition.id)"
            >
              ✕
            </button>
          </div>

          <div class="project-modal__tags">
            <button
              v-permission-disabled="taskAttributePermission"
              class="project-modal__tag-add"
              type="button"
              :data-testid="`${props.dataTestid}-AddAttributeBtn`"
              @click="addTaskAttribute"
            >
              + Добавить атрибут
            </button>
          </div>
        </div>

        <!-- Описание проекта -->
        <div class="short-information__category">
          <h4 class="short-information__category-title">Описание проекта</h4>
          <YTextarea
            v-model="state.form.description"
            class="project-modal__description"
            data-tour-id="ModalProject-Field-VvediteOpisanieProekta-3"
            maxlength="500"
            placeholder="Введите описание проекта"
            type="minor"
            :data-testid="`${props.dataTestid}-DescriptionTextarea`"
          />
        </div>
      </section>
    </template>

    <template #bottom>
      <div class="project-modal__buttons">
        <div class="project-modal__buttons-left">
          <YButton
            data-tour-id="ModalProject-Button-Otmenit-3"
            type="outline"
            :data-testid="`${props.dataTestid}-CancelBtn`"
            @click="handleCancel"
          >
            Отменить
          </YButton>

          <YButton
            v-permission-disabled="{
              resource: 'general.projects',
              action: isEditMode ? 'update' : 'create'
            }"
            data-tour-id="ModalProject-Button-Sohranit-4"
            :data-testid="`${props.dataTestid}-SaveBtn`"
            :disabled="
              props.isSaving || hasInvalidTaskAttributes || !canManageProject
            "
            @click="handleSave"
          >
            {{ isEditMode ? 'Сохранить' : 'Создать' }}
          </YButton>
        </div>

        <YButton
          v-if="isEditMode"
          v-permission-disabled="{
            resource: 'general.projects',
            action: 'archive'
          }"
          class="project-modal__buttons-archive"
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
          В Архив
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
import { modalProjectTour } from './modal-project.tour';
import { computed, reactive, watch } from 'vue';
import ModalRight from '@/UI/ModalRight.vue';
import ModalConfirm from '@/UI/ModalConfirm.vue';
import ModalTag from './ModalTag.vue';
import BoardUserFilter from './BoardUserFilter.vue';
import type { ITagForm } from './ModalTag.vue';
import { useAuthStore } from '@/stores/auth';
import { usePermissionsStore } from '@/stores/permissions';
import { PROJECTS_PERMISSIONS } from '@/utils/permissions/permission-policies';
import type { IBoardUserOption } from '@/stores/task-board-projects';
import { useTaskBoardProjectsStore } from '@/stores/task-board-projects';
import { generateProjectPrefix } from '@/utils/project-prefix';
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
    attributesOwnerOnly?: boolean;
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
      attributesOwnerOnly: boolean;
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
    attributesOwnerOnly: true,
    taskAttributeDefinitions: [] as ITaskAttributeDefinition[]
  }
});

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

/** Запрещает сохранение пустых и повторяющихся названий атрибутов. */
const hasInvalidTaskAttributes = computed(() => {
  const names = state.form.taskAttributeDefinitions.map(definition =>
    definition.name.trim().toLocaleLowerCase('ru')
  );

  return names.some(name => !name) || new Set(names).size !== names.length;
});

watch(
  () => props.open,
  () => {
    if (props.open) {
      if (props.project) {
        state.form.name = props.project.title;
        state.form.attributesOwnerOnly =
          props.project.attributesOwnerOnly !== false;
        state.form.prefix = props.project.prefix || '';
        state.form.description = props.project.description;
        state.form.membersIds = [...props.project.membersIds];
        state.form.tags = props.project.tags ? [...props.project.tags] : [];
        state.form.taskAttributeDefinitions = (
          props.project.taskAttributeDefinitions || []
        ).map(definition => ({ ...definition }));
      } else {
        state.form.name = '';
        state.form.attributesOwnerOnly = true;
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

const handleSave = (): void => {
  if (props.isSaving || !canManageProject.value) return;
  if (hasInvalidTaskAttributes.value) return;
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

const { startThisTour } = useTour('modal-project-tour', modalProjectTour);
</script>

<style scoped>
@import url('@/assets/style/short-information.css');

.project-modal__filter {
  --options-max-height: 280px;
}

.project-modal__buttons {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
}

.project-modal__buttons-left {
  display: flex;
  gap: 20px;
}

.project-modal :deep(.modal-right__main_with-bottom) {
  padding-bottom: 0;
}

.project-modal :deep(.modal-right__content_with-bottom) {
  gap: 15px;
}

:deep(fieldset.input-yui-kit input.input-yui-kit__input) {
  font-size: 14px;
  line-height: 21px;
}

/* Поля проекта используют тот же голубой фон, что стандартные minor-поля. */
.project-modal__name.input-yui-kit,
.project-modal__description.input-yui-kit {
  background-color: var(--table-surface-header);
}

/* Описание остаётся многострочным и допускает увеличение высоты. */
.project-modal__description :deep(textarea.input-yui-kit__input) {
  min-height: 120px;
  height: auto;
  resize: vertical;
  border: 0;
  border-radius: 5px;
  font-size: 14px;
  line-height: 21px;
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
  display: inline-flex;
  align-items: center;
  gap: 3px;
  padding: 3px;
  border-radius: 5px;
  background-color: var(--surface-overlay, #eef4ff);
  cursor: pointer;
  transition: opacity 0.15s;
}

.project-modal__tag:hover {
  opacity: 0.85;
}

.project-modal__tag-label {
  font-size: 12px;
  font-weight: 700;
  padding: 2px 6px 3px 6px;
  border-radius: 5px;
  white-space: nowrap;
  line-height: 1;
}

.project-modal__tag-remove {
  --width: 10px;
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

.project-modal__tag-add {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 10px;
  border: 1px dashed #ccc;
  border-radius: 5px;
  background: transparent;
  color: var(--text-secondary, var(--text-secondary));
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s;
}

.project-modal__tag-add:hover {
  border-color: var(--text-brand);
  color: var(--text-brand);
}

/* === Атрибуты задач === */
.project-modal__attribute-row {
  display: grid;
  grid-template-columns: minmax(0, 60%) minmax(0, 1fr) 24px;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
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
  padding-block: 1px;
}

.project-modal__attribute-type :deep(.filter__header) {
  width: 100%;
  max-width: 100%;
  box-sizing: border-box;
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
}

.project-modal__attribute-remove:hover {
  color: var(--text-brand);
}
</style>
