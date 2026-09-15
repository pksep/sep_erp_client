<template>
  <section
    aria-label="Поиск и фильтры задач"
    class="task-board-filters"
    :data-testid="props.dataTestid"
  >
    <div
      v-if="props.canEditProject"
      class="task-board-filters__control task-board-filters__control--settings"
    >
      <YButton
        aria-label="Открыть настройки проекта"
        class="task-board-filters__settings"
        type="ghost"
        :data-testid="`${props.dataTestid}-Settings`"
        @click="emit('open-project-settings')"
        data-tour-id="TaskBoardFilters-Button-OtkrytNastroikiProekta-1"
      >
        <YIcon height="24" name="settings" width="24" />
      </YButton>
    </div>
    <div
      class="task-board-filters__control task-board-filters__control--search"
    >
      <YSearch
        v-model="searchModel"
        class="task-board-filters__search"
        height="40px"
        placeholder="Поиск"
        :data-testid="`${props.dataTestid}-Search`"
        :show-history="false"
        data-tour-id="TaskBoardFilters-Filter-Poisk-1"
      />
    </div>
    <div class="task-board-filters__filter-scroll">
      <div class="task-board-filters__filter-group">
        <YSelectList
          class="task-board-filters__add-filter"
          is-use-anchor
          :data-testid="`${props.dataTestid}-AddFilter`"
          :is-opened="state.isAddFilterOpened"
          @change="handleAddFilterOpenChange"
        >
          <template #body="{ closeOpenList }">
            <button
              class="task-board-filters__add-filter-button"
              type="button"
              :aria-controls="addFilterOptionsId"
              :aria-expanded="state.isAddFilterOpened"
              @click="closeOpenList"
              data-tour-id="TaskBoardFilters-Button-DobavitFiltr-2"
            >
              <YIcon height="16" name="plus" width="16" />
              <span>Добавить фильтр</span>
            </button>
          </template>
          <template #options>
            <div
              :id="addFilterOptionsId"
              class="task-board-filters__add-options"
            >
              <button
                v-for="filter in availableFilters"
                :key="filter.key"
                class="task-board-filters__add-option"
                type="button"
                @click.stop="addFilter(filter.key)"
                data-tour-id="TaskBoardFilters-Button-Deistvie3-3"
              >
                {{ filter.label }}
              </button>
              <span
                v-if="!availableFilters.length"
                class="task-board-filters__add-empty"
              >
                Все фильтры добавлены
              </span>
            </div>
          </template>
        </YSelectList>
        <YBaseFilter
          v-model="projectIdModel"
          class="task-board-filters__filter task-board-filters__filter--project"
          default-option="Не выбран"
          title="Проект:"
          is-search
          :data-testid="`${props.dataTestid}-Project`"
          :options="props.projectOptions"
          @change="handleProjectChange"
          data-tour-id="TaskBoardFilters-Filter-Proekt-2"
        />
        <template
          v-for="activeFilter in state.activeFilters"
          :key="activeFilter"
        >
          <div
            v-if="activeFilter === 'assignee'"
            class="task-board-filters__optional-filter"
          >
            <BoardUserFilter
              v-model="assigneeIdsModel"
              class="task-board-filters__filter"
              default-option="Не выбран"
              title="Исполнители:"
              fixed-options
              :data-testid="`${props.dataTestid}-Assignee`"
              :is-posible-to-clear="false"
              :options="props.users"
              data-tour-id="TaskBoardFilters-Filter-Ispolniteli-3"
            />
            <button
              aria-label="Убрать фильтр «Исполнители»"
              class="task-board-filters__remove-filter"
              type="button"
              @click="removeFilter('assignee')"
              data-tour-id="TaskBoardFilters-Button-UbratFiltrIspolniteli-4"
            >
              <YIcon height="16" name="cross-large" width="16" />
            </button>
          </div>
          <div
            v-else-if="activeFilter === 'priority'"
            class="task-board-filters__optional-filter"
          >
            <YBaseFilter
              v-model="prioritiesModel"
              class="task-board-filters__filter"
              default-option="Не выбран"
              title="Приоритет:"
              :data-testid="`${props.dataTestid}-Priority`"
              :options="priorityOptions"
              data-tour-id="TaskBoardFilters-Filter-Prioritet-4"
            />
            <button
              aria-label="Убрать фильтр «Приоритет»"
              class="task-board-filters__remove-filter"
              type="button"
              @click="removeFilter('priority')"
              data-tour-id="TaskBoardFilters-Button-UbratFiltrPrioritet-5"
            >
              <YIcon height="16" name="cross-large" width="16" />
            </button>
          </div>
          <div
            v-else-if="activeFilter === 'tag'"
            class="task-board-filters__optional-filter"
          >
            <YBaseFilter
              v-model="tagIdsModel"
              class="task-board-filters__filter"
              default-option="Не выбран"
              title="Тег:"
              is-search
              :data-testid="`${props.dataTestid}-Tag`"
              :options="tagOptions"
              data-tour-id="TaskBoardFilters-Filter-Teg-5"
            />
            <button
              aria-label="Убрать фильтр «Тег»"
              class="task-board-filters__remove-filter"
              type="button"
              @click="removeFilter('tag')"
              data-tour-id="TaskBoardFilters-Button-UbratFiltrTeg-6"
            >
              <YIcon height="16" name="cross-large" width="16" />
            </button>
          </div>
          <div v-else class="task-board-filters__optional-filter">
            <YBaseFilter
              v-model="showSubtasksValue"
              class="task-board-filters__filter task-board-filters__filter--subtasks"
              default-option="Нет"
              title="Подзадачи:"
              :data-testid="`${props.dataTestid}-Subtasks`"
              :options="subtaskVisibilityOptions"
              data-tour-id="TaskBoardFilters-Filter-Podzadachi-6"
            />
            <button
              aria-label="Убрать фильтр «Подзадачи»"
              class="task-board-filters__remove-filter"
              type="button"
              @click="removeFilter('subtasks')"
              data-tour-id="TaskBoardFilters-Button-UbratFiltrPodzadachi-7"
            >
              <YIcon height="16" name="cross-large" width="16" />
            </button>
          </div>
        </template>
      </div>
    </div>
  </section>
</template>
<script setup lang="ts">
import { computed, onMounted, reactive, useId, watch } from 'vue';import BoardUserFilter from '@/views/TaskBoard/BoardUserFilter.vue';import type {  ITaskBoardFilterDefinition,  ITaskBoardFiltersProps,  ITaskBoardSelectOption,  ITaskBoardStoredFilterValues,  TTaskBoardOptionalFilter} from '@/views/TaskBoard/interface/task-filters';defineOptions({ name: 'TaskBoardFilters' });const props = withDefaults(defineProps<ITaskBoardFiltersProps>(), {  canEditProject: false,  projectOptions: () => [],  users: () => [],  tags: () => [],  dataTestid: 'TaskBoardFilters'});const emit = defineEmits<{  (e: 'open-project-settings'): void;  (e: 'project-change', projectId: string): void;}>();const searchModel = defineModel<string>('search', { required: true });const projectIdModel = defineModel<string>('projectId', { required: true });const assigneeIdsModel = defineModel<string[]>('assigneeIds', {  required: true});const prioritiesModel = defineModel<string[]>('priorities', {  required: true});const tagIdsModel = defineModel<string[]>('tagIds', { required: true });const showSubtasksModel = defineModel<boolean>('showSubtasks', {  required: true});const addFilterOptionsId = `task-board-add-filter-options-${useId()}`;const optionalFilters: ITaskBoardFilterDefinition[] = [  { key: 'assignee', label: 'Исполнитель' },  { key: 'priority', label: 'Приоритет' },  { key: 'tag', label: 'Тег' },  { key: 'subtasks', label: 'Подзадачи' }];const priorityOptions: ITaskBoardSelectOption[] = [  { key: 'low', value: 'Низкий' },  { key: 'medium', value: 'Средний' },  { key: 'high', value: 'Высокий' },  { key: 'urgent', value: 'Наивысший' }];const subtaskVisibilityOptions: ITaskBoardSelectOption[] = [  { key: 'yes', value: 'Да' },  { key: 'no', value: 'Нет' }];const TASK_BOARD_FILTERS_STORAGE_PREFIX = 'task-board-filters:';const priorityKeys = new Set(priorityOptions.map(option => option.key));const state = reactive({  isAddFilterOpened: false,  isStorageReady: false,  activeFilters: [] as TTaskBoardOptionalFilter[]});const availableFilters = computed(() =>  optionalFilters.filter(filter => !state.activeFilters.includes(filter.key)));/** Преобразует boolean-состояние в строковый ключ однозначного YBaseFilter. */const showSubtasksValue = computed({  get: (): string => (showSubtasksModel.value ? 'yes' : 'no'),  set: (value: string): void => {    showSubtasksModel.value = value === 'yes';  }});const tagOptions = computed<ITaskBoardSelectOption[]>(() =>  props.tags.map(tag => ({    // YBaseFilter использует key как значение модели.    key: tag.value,    // В списке показываем имя тега из проекта.    value: tag.label  })));/** Возвращает ключ локального хранилища для фильтров конкретного проекта. */const getFiltersStorageKey = (projectId: string): string =>  `${TASK_BOARD_FILTERS_STORAGE_PREFIX}${projectId}`;/** Проверяет, является ли значение поддерживаемым опциональным фильтром. */const isOptionalFilter = (value: unknown): value is TTaskBoardOptionalFilter =>  optionalFilters.some(filter => filter.key === value);/** Нормализует неизвестное значение в массив уникальных строк. */const normalizeStoredStringArray = (value: unknown): string[] =>  Array.isArray(value)    ? Array.from(        new Set(          value.filter(            (item): item is string =>              typeof item === 'string' && item.length > 0          )        )      )    : [];/** Возвращает пустое состояние локальных фильтров. */const createEmptyStoredFilters = (): ITaskBoardStoredFilterValues => ({  search: '',  activeFilters: [],  assigneeIds: [],  priorities: [],  tagIds: [],  showSubtasks: false});/** Читает и проверяет сохранённые фильтры проекта из браузера. */const readStoredFilters = (projectId: string): ITaskBoardStoredFilterValues => {  if (typeof window === 'undefined') return createEmptyStoredFilters();  try {    const rawValue = window.localStorage.getItem(      getFiltersStorageKey(projectId)    );    if (!rawValue) return createEmptyStoredFilters();    const parsed = JSON.parse(      rawValue    ) as Partial<ITaskBoardStoredFilterValues>;    const activeFilters = Array.isArray(parsed.activeFilters)      ? Array.from(new Set(parsed.activeFilters.filter(isOptionalFilter)))      : [];    return {      search: typeof parsed.search === 'string' ? parsed.search : '',      activeFilters,      assigneeIds: normalizeStoredStringArray(parsed.assigneeIds),      priorities: normalizeStoredStringArray(parsed.priorities).filter(value =>        priorityKeys.has(value)      ),      tagIds: normalizeStoredStringArray(parsed.tagIds),      showSubtasks:        activeFilters.includes('subtasks') && parsed.showSubtasks === true    };  } catch {    return createEmptyStoredFilters();  }};/** Восстанавливает фильтры текущего проекта из локального хранилища. */const restoreStoredFilters = (projectId: string): void => {  const storedFilters = readStoredFilters(projectId);  searchModel.value = storedFilters.search;  state.activeFilters = storedFilters.activeFilters;  assigneeIdsModel.value = storedFilters.assigneeIds;  prioritiesModel.value = storedFilters.priorities;  tagIdsModel.value = storedFilters.tagIds;  showSubtasksModel.value = storedFilters.showSubtasks;};/** Сохраняет выбранные фильтры текущего проекта только в браузере. */const saveStoredFilters = (): void => {  if (!state.isStorageReady || typeof window === 'undefined') return;  const storedFilters: ITaskBoardStoredFilterValues = {    search: searchModel.value,    activeFilters: state.activeFilters,    assigneeIds: assigneeIdsModel.value,    priorities: prioritiesModel.value,    tagIds: tagIdsModel.value,    showSubtasks: showSubtasksModel.value  };  try {    window.localStorage.setItem(      getFiltersStorageKey(projectIdModel.value),      JSON.stringify(storedFilters)    );  } catch {    // Ошибка localStorage не должна ломать работу самих фильтров.  }};/** Синхронизирует открытое состояние списка доступных фильтров. */const handleAddFilterOpenChange = (isOpened: boolean): void => {  // YSelectList закрывается также по клику вне компонента.  state.isAddFilterOpened = isOpened;};/** Добавляет выбранный фильтр в панель и закрывает список. */const addFilter = (filter: TTaskBoardOptionalFilter): void => {  // Защищаемся от повторного добавления одного фильтра.  if (!state.activeFilters.includes(filter)) {    state.activeFilters.unshift(filter);  }  // После выбора меню больше не требуется.  state.isAddFilterOpened = false;};/** Удаляет фильтр из панели и сбрасывает связанное значение. */const removeFilter = (filter: TTaskBoardOptionalFilter): void => {  // Сначала скрываем сам контрол.  state.activeFilters = state.activeFilters.filter(item => item !== filter);  // Скрытый фильтр не должен продолжать влиять на задачи.  if (filter === 'assignee') assigneeIdsModel.value = [];  if (filter === 'priority') prioritiesModel.value = [];  if (filter === 'tag') tagIdsModel.value = [];  if (filter === 'subtasks') showSubtasksModel.value = false;};/** Передаёт родителю новый проект после одиночного выбора. */const handleProjectChange = (value: string | string[]): void => {  // Проект является одиночным фильтром, поэтому массив здесь не ожидается.  const nextProjectId = Array.isArray(value) ? value[0] || '' : value;  if (nextProjectId) {    emit('project-change', nextProjectId);  }};watch(  [    searchModel,    assigneeIdsModel,    prioritiesModel,    tagIdsModel,    showSubtasksModel,    () => state.activeFilters  ],  saveStoredFilters,  { deep: true });onMounted(() => {  restoreStoredFilters(projectIdModel.value);  state.isStorageReady = true;  saveStoredFilters();});
</script>
<style scoped>
.task-board-filters {
  display: flex;
  width: 100%;
  min-width: 0;
  height: 50px;
  align-items: center;
  gap: 5px;
  box-sizing: border-box;
  background: transparent;
}
.task-board-filters__control,
.task-board-filters__filter-group {
  height: 50px;
  padding: 5px;
  box-sizing: border-box;
  border-radius: 5px;
  background: var(--surface-overlay);
}
.task-board-filters__control {
  flex: 0 0 auto;
}
.task-board-filters__control--settings {
  width: 50px;
}
.task-board-filters__control--search {
  width: 230px;
}
.task-board-filters__filter-group {
  display: flex;
  width: fit-content;
  min-width: max-content;
  align-items: center;
  gap: 5px;
}
.task-board-filters__filter-scroll {
  min-width: 0;
  height: 50px;
  flex: 1 1 auto;
  overflow-x: auto;
  overflow-y: hidden;
  overscroll-behavior-inline: contain;
  scrollbar-width: none;
  -ms-overflow-style: none;
}
.task-board-filters__filter-scroll::-webkit-scrollbar {
  width: 0;
  height: 0;
  display: none;
}
.task-board-filters__settings.button-yui-kit {
  width: 40px;
  min-width: 40px;
  height: 40px;
  min-height: 40px;
  padding: 8px;
  justify-content: center;
  border: 0;
  color: var(--text-secondary, var(--text-secondary));
}
.task-board-filters__settings.button-yui-kit:focus-visible,
.task-board-filters__add-filter-button:focus-visible,
.task-board-filters__remove-filter:focus-visible,
.task-board-filters__add-option:focus-visible {
  outline: 2px solid var(--border-hover, var(--border-hover));
  outline-offset: -2px;
}
.task-board-filters__search {
  width: 100%;
  min-width: 0;
}
.task-board-filters__search :deep(.search-yui-kit__dropdown) {
  border-radius: 5px;
}
.task-board-filters__add-filter {
  --width: auto;
  flex: 0 0 auto;
  margin-inline-end: 5px;
}
.task-board-filters__add-filter-button {
  display: flex;
  height: 40px;
  padding: 0 12px;
  align-items: center;
  justify-content: center;
  gap: 8px;
  border: 1px solid var(--border-table, #e7e7e7);
  border-radius: 10px;
  background: transparent;
  color: var(--text-secondary, var(--text-secondary));
  font: inherit;
  font-size: 14px;
  line-height: 18px;
  white-space: nowrap;
  transition: all 0.2s ease;
  cursor: pointer;
}
.task-board-filters__add-filter-button:hover,
.task-board-filters__add-filter-button[aria-expanded='true'] {
  border-color: var(--border-hover, var(--border-hover));
}
.task-board-filters__add-filter :deep(.select-list-yui-kit__list) {
  width: 190px;
  padding: 5px;
  border: 0;
  box-shadow: 0 4px 9.8px 0 #0000000d;
}
.task-board-filters__add-options {
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.task-board-filters__add-option {
  min-height: 36px;
  padding: 8px 10px;
  border: 0;
  border-radius: 5px;
  background: transparent;
  color: var(--text-primary, var(--text-primary));
  font: inherit;
  font-size: 14px;
  text-align: left;
  cursor: pointer;
}
.task-board-filters__add-option:hover,
.task-board-filters__add-option:focus-visible {
  background: var(--action-secondary-hover-bg, #f2f7ff);
}
.task-board-filters__add-empty {
  padding: 10px;
  color: var(--text-secondary, var(--text-secondary));
  font-size: 13px;
  white-space: nowrap;
}
.task-board-filters__filter,
.task-board-filters__filter--project,
.task-board-filters__optional-filter {
  flex: 0 0 auto;
}
.task-board-filters__filter {
  --width: max-content;
  width: max-content;
}
.task-board-filters__filter :deep(.filter__header) {
  height: 40px;
  min-height: 40px;
  box-sizing: border-box;
  border-radius: 10px;
}
.task-board-filters__filter--subtasks :deep(.filter__options) {
  box-sizing: border-box;
  width: 90px;
  min-width: 0;
  max-width: 90px;
}
.task-board-filters__optional-filter {
  position: relative;
}
.task-board-filters__optional-filter :deep(.filter__header) {
  padding-inline-end: 34px;
}
.task-board-filters__remove-filter {
  position: absolute;
  z-index: 2;
  inset-block-start: 50%;
  inset-inline-end: 8px;
  display: inline-flex;
  width: 20px;
  height: 20px;
  padding: 0;
  align-items: center;
  justify-content: center;
  transform: translateY(-50%);
  border: 0;
  border-radius: 4px;
  background: transparent;
  color: var(--text-secondary, var(--text-secondary));
  cursor: pointer;
}
.task-board-filters__remove-filter:hover {
  background: var(--background-light-color, #f0f0f5);
}
</style>
<template>
  <section
    aria-label="Поиск и фильтры задач"
    class="task-board-filters"
    :data-testid="props.dataTestid"
    @focusin="positionFilterSummary"
    @pointermove="positionFilterSummary"
    @pointerover="positionFilterSummary"
  >
    <div
      class="task-board-filters__control task-board-filters__control--search"
    >
      <YSearch
        v-model="searchModel"
        class="task-board-filters__search"
        height="40px"
        placeholder="Поиск"
        :data-testid="`${props.dataTestid}-Search`"
        :show-history="false"
      />
    </div>
    <div
      v-if="props.canEditProject"
      class="task-board-filters__control task-board-filters__control--settings"
    >
      <YButton
        v-permission-disabled="PROJECTS_PERMISSIONS.update"
        aria-label="Открыть настройки проекта"
        class="task-board-filters__settings"
        type="ghost"
        :data-testid="`${props.dataTestid}-Settings`"
        @click="emit('open-project-settings')"
      >
        <YIcon height="24" name="settings" width="24" />
      </YButton>
    </div>
    <TaskBoardViewSwitch v-model="viewModel" />
    <div
      class="task-board-filters__filter-scroll"
      @scroll="refreshFilterSummary"
    >
      <div class="task-board-filters__filter-group">
        <YSelectList
          class="task-board-filters__add-filter"
          is-use-anchor
          :data-testid="`${props.dataTestid}-AddFilter`"
          :is-opened="state.isAddFilterOpened"
          @change="handleAddFilterOpenChange"
        >
          <template #body="{ closeOpenList }">
            <button
              class="task-board-filters__add-filter-button"
              type="button"
              :aria-controls="addFilterOptionsId"
              :aria-expanded="state.isAddFilterOpened"
              @click="closeOpenList"
            >
              <YIcon height="16" name="plus" width="16" />
              <span>Добавить фильтр</span>
            </button>
          </template>
          <template #options>
            <div
              :id="addFilterOptionsId"
              class="task-board-filters__add-options"
            >
              <button
                v-for="filter in availableFilters"
                :key="filter.key"
                class="task-board-filters__add-option"
                type="button"
                @click.stop="addFilter(filter.key)"
              >
                {{ filter.label }}
              </button>
              <span
                v-if="!availableFilters.length"
                class="task-board-filters__add-empty"
              >
                Все фильтры добавлены
              </span>
            </div>
          </template>
        </YSelectList>
        <YBaseFilter
          v-model="projectIdModel"
          class="task-board-filters__filter task-board-filters__filter--project"
          default-option="Не выбран"
          title="Проект:"
          is-search
          :data-testid="`${props.dataTestid}-Project`"
          :options="props.projectOptions"
          @change="handleProjectChange"
        />
        <template
          v-for="activeFilter in state.activeFilters"
          :key="activeFilter"
        >
          <div
            v-if="activeFilter === 'assignee'"
            class="task-board-filters__optional-filter"
          >
            <BoardUserFilter
              v-model="assigneeIdsModel"
              class="task-board-filters__filter"
              default-option="Не выбран"
              title="Исполнители:"
              fixed-options
              :data-testid="`${props.dataTestid}-Assignee`"
              :is-posible-to-clear="false"
              :options="props.users"
            />
            <button
              aria-label="Убрать фильтр «Исполнители»"
              class="task-board-filters__remove-filter"
              type="button"
              @click="removeFilter('assignee')"
            >
              <YIcon height="16" name="cross-large" width="16" />
            </button>
          </div>
          <div
            v-else-if="activeFilter === 'priority'"
            class="task-board-filters__optional-filter"
          >
            <YBaseFilter
              v-model="prioritiesModel"
              class="task-board-filters__filter"
              default-option="Не выбран"
              title="Приоритет:"
              :data-testid="`${props.dataTestid}-Priority`"
              :options="priorityOptions"
            />
            <button
              aria-label="Убрать фильтр «Приоритет»"
              class="task-board-filters__remove-filter"
              type="button"
              @click="removeFilter('priority')"
            >
              <YIcon height="16" name="cross-large" width="16" />
            </button>
          </div>
          <div
            v-else-if="activeFilter === 'tag'"
            class="task-board-filters__optional-filter"
          >
            <YBaseFilter
              v-model="tagIdsModel"
              class="task-board-filters__filter"
              default-option="Не выбран"
              title="Тег:"
              is-search
              :data-testid="`${props.dataTestid}-Tag`"
              :options="tagOptions"
            />
            <button
              aria-label="Убрать фильтр «Тег»"
              class="task-board-filters__remove-filter"
              type="button"
              @click="removeFilter('tag')"
            >
              <YIcon height="16" name="cross-large" width="16" />
            </button>
          </div>
          <div v-else class="task-board-filters__optional-filter">
            <YBaseFilter
              v-model="showSubtasksValue"
              class="task-board-filters__filter task-board-filters__filter--subtasks"
              default-option="Нет"
              title="Подзадачи:"
              :data-testid="`${props.dataTestid}-Subtasks`"
              :options="subtaskVisibilityOptions"
            />
            <button
              aria-label="Убрать фильтр «Подзадачи»"
              class="task-board-filters__remove-filter"
              type="button"
              @click="removeFilter('subtasks')"
            >
              <YIcon height="16" name="cross-large" width="16" />
            </button>
          </div>
        </template>
      </div>
    </div>
  </section>
</template>
<script setup lang="ts">
import { computed, onMounted, onUnmounted, reactive, useId, watch } from 'vue';import BoardUserFilter from '@/views/TaskBoard/BoardUserFilter.vue';import TaskBoardViewSwitch from './TaskBoardViewSwitch.vue';import type { TTaskBoardView } from './interface/task-board-view';import type {  ITaskBoardFilterDefinition,  ITaskBoardFiltersProps,  ITaskBoardSelectOption,  ITaskBoardStoredFilterValues,  TTaskBoardOptionalFilter} from '@/views/TaskBoard/interface/task-filters';import { PROJECTS_PERMISSIONS } from '@/utils/permissions/permission-policies';defineOptions({ name: 'TaskBoardFilters' });const props = withDefaults(defineProps<ITaskBoardFiltersProps>(), {  canEditProject: false,  projectOptions: () => [],  users: () => [],  tags: () => [],  dataTestid: 'TaskBoardFilters'});const emit = defineEmits<{  (e: 'open-project-settings'): void;  (e: 'project-change', projectId: string): void;}>();let activeSummary: HTMLElement | null = null;/** Поднимает штатный список выбранных значений над прокруткой фильтров и заголовками. */const positionFilterSummary = (event: Event): void => {  const target = event.target;  if (!(target instanceof Element)) return;  const anchor = target.closest<HTMLElement>(    '.filter__count, .filter__header-tooltip'  );  const summary = anchor?.querySelector<HTMLElement>('.filter__values');  if (!anchor || !summary) return;  if (activeSummary !== summary) hideFilterSummary();  activeSummary = summary;  refreshFilterSummary();};/** Сохраняет привязку к счётчику при горизонтальной прокрутке и масштабе. */const refreshFilterSummary = (): void => {  const summary = activeSummary;  const anchor = summary?.parentElement;  if (!summary || !anchor) return;  if (!anchor.matches(':hover, :focus-within')) {    hideFilterSummary();    return;  }  summary.style.removeProperty('visibility');  const rect = anchor.getBoundingClientRect();  const bounds = summary.getBoundingClientRect();  // Координаты DOM учитывают масштаб; fixed-смещения задаются в CSS-пикселях.  const scale = summary.offsetWidth ? bounds.width / summary.offsetWidth : 1;  const left = Math.max(    8,    Math.min(rect.left, window.innerWidth - bounds.width - 8)  );  const top =    rect.bottom + bounds.height <= window.innerHeight - 8      ? rect.bottom      : Math.max(8, rect.top - bounds.height);  summary.style.left = `${left / scale}px`;  summary.style.top = `${top / scale}px`;};/** Не оставляет плашку на старом месте при прокрутке или изменении размеров окна. */const hideFilterSummary = (): void => {  if (activeSummary) activeSummary.style.visibility = 'hidden';  activeSummary = null;};const searchModel = defineModel<string>('search', { required: true });const viewModel = defineModel<TTaskBoardView>('view', { default: 'cards' });const projectIdModel = defineModel<string>('projectId', { required: true });const assigneeIdsModel = defineModel<string[]>('assigneeIds', {  required: true});const prioritiesModel = defineModel<string[]>('priorities', {  required: true});const tagIdsModel = defineModel<string[]>('tagIds', { required: true });const showSubtasksModel = defineModel<boolean>('showSubtasks', {  required: true});const addFilterOptionsId = `task-board-add-filter-options-${useId()}`;const optionalFilters: ITaskBoardFilterDefinition[] = [  { key: 'assignee', label: 'Исполнитель' },  { key: 'priority', label: 'Приоритет' },  { key: 'tag', label: 'Тег' },  { key: 'subtasks', label: 'Подзадачи' }];const priorityOptions: ITaskBoardSelectOption[] = [  { key: 'low', value: 'Низкий' },  { key: 'medium', value: 'Средний' },  { key: 'high', value: 'Высокий' },  { key: 'urgent', value: 'Наивысший' }];const subtaskVisibilityOptions: ITaskBoardSelectOption[] = [  { key: 'yes', value: 'Да' },  { key: 'no', value: 'Нет' }];const TASK_BOARD_FILTERS_STORAGE_PREFIX = 'task-board-filters:';const priorityKeys = new Set(priorityOptions.map(option => option.key));const state = reactive({  isAddFilterOpened: false,  isStorageReady: false,  activeFilters: [] as TTaskBoardOptionalFilter[]});const availableFilters = computed(() =>  optionalFilters.filter(filter => !state.activeFilters.includes(filter.key)));/** Преобразует boolean-состояние в строковый ключ однозначного YBaseFilter. */const showSubtasksValue = computed({  get: (): string => (showSubtasksModel.value ? 'yes' : 'no'),  set: (value: string): void => {    showSubtasksModel.value = value === 'yes';  }});const tagOptions = computed<ITaskBoardSelectOption[]>(() =>  props.tags.map(tag => ({    // YBaseFilter использует key как значение модели.    key: tag.value,    // В списке показываем имя тега из проекта.    value: tag.label  })));/** Возвращает ключ локального хранилища для фильтров конкретного проекта. */const getFiltersStorageKey = (projectId: string): string =>  `${TASK_BOARD_FILTERS_STORAGE_PREFIX}${projectId}`;/** Проверяет, является ли значение поддерживаемым опциональным фильтром. */const isOptionalFilter = (value: unknown): value is TTaskBoardOptionalFilter =>  optionalFilters.some(filter => filter.key === value);/** Нормализует неизвестное значение в массив уникальных строк. */const normalizeStoredStringArray = (value: unknown): string[] =>  Array.isArray(value)    ? Array.from(        new Set(          value.filter(            (item): item is string =>              typeof item === 'string' && item.length > 0          )        )      )    : [];/** Возвращает пустое состояние локальных фильтров. */const createEmptyStoredFilters = (): ITaskBoardStoredFilterValues => ({  search: '',  activeFilters: [],  assigneeIds: [],  priorities: [],  tagIds: [],  showSubtasks: false});/** Читает и проверяет сохранённые фильтры проекта из браузера. */const readStoredFilters = (projectId: string): ITaskBoardStoredFilterValues => {  if (typeof window === 'undefined') return createEmptyStoredFilters();  try {    const rawValue = window.localStorage.getItem(      getFiltersStorageKey(projectId)    );    if (!rawValue) return createEmptyStoredFilters();    const parsed = JSON.parse(      rawValue    ) as Partial<ITaskBoardStoredFilterValues>;    const activeFilters = Array.isArray(parsed.activeFilters)      ? Array.from(new Set(parsed.activeFilters.filter(isOptionalFilter)))      : [];    return {      search: typeof parsed.search === 'string' ? parsed.search : '',      activeFilters,      assigneeIds: normalizeStoredStringArray(parsed.assigneeIds),      priorities: normalizeStoredStringArray(parsed.priorities).filter(value =>        priorityKeys.has(value)      ),      tagIds: normalizeStoredStringArray(parsed.tagIds),      showSubtasks:        activeFilters.includes('subtasks') && parsed.showSubtasks === true    };  } catch {    return createEmptyStoredFilters();  }};/** Восстанавливает фильтры текущего проекта из локального хранилища. */const restoreStoredFilters = (projectId: string): void => {  const storedFilters = readStoredFilters(projectId);  searchModel.value = storedFilters.search;  state.activeFilters = storedFilters.activeFilters;  assigneeIdsModel.value = storedFilters.assigneeIds;  prioritiesModel.value = storedFilters.priorities;  tagIdsModel.value = storedFilters.tagIds;  showSubtasksModel.value = storedFilters.showSubtasks;};/** Сохраняет выбранные фильтры текущего проекта только в браузере. */const saveStoredFilters = (): void => {  if (!state.isStorageReady || typeof window === 'undefined') return;  const storedFilters: ITaskBoardStoredFilterValues = {    search: searchModel.value,    activeFilters: state.activeFilters,    assigneeIds: assigneeIdsModel.value,    priorities: prioritiesModel.value,    tagIds: tagIdsModel.value,    showSubtasks: showSubtasksModel.value  };  try {    window.localStorage.setItem(      getFiltersStorageKey(projectIdModel.value),      JSON.stringify(storedFilters)    );  } catch {    // Ошибка localStorage не должна ломать работу самих фильтров.  }};/** Синхронизирует открытое состояние списка доступных фильтров. */const handleAddFilterOpenChange = (isOpened: boolean): void => {  // YSelectList закрывается также по клику вне компонента.  state.isAddFilterOpened = isOpened;};/** Добавляет выбранный фильтр в панель и закрывает список. */const addFilter = (filter: TTaskBoardOptionalFilter): void => {  // Защищаемся от повторного добавления одного фильтра.  if (!state.activeFilters.includes(filter)) {    state.activeFilters.unshift(filter);  }  // После выбора меню больше не требуется.  state.isAddFilterOpened = false;};/** Удаляет фильтр из панели и сбрасывает связанное значение. */const removeFilter = (filter: TTaskBoardOptionalFilter): void => {  // Сначала скрываем сам контрол.  state.activeFilters = state.activeFilters.filter(item => item !== filter);  // Скрытый фильтр не должен продолжать влиять на задачи.  if (filter === 'assignee') assigneeIdsModel.value = [];  if (filter === 'priority') prioritiesModel.value = [];  if (filter === 'tag') tagIdsModel.value = [];  if (filter === 'subtasks') showSubtasksModel.value = false;};/** Передаёт родителю новый проект после одиночного выбора. */const handleProjectChange = (value: string | string[]): void => {  // Проект является одиночным фильтром, поэтому массив здесь не ожидается.  const nextProjectId = Array.isArray(value) ? value[0] || '' : value;  if (nextProjectId) {    emit('project-change', nextProjectId);  }};watch(  [    searchModel,    assigneeIdsModel,    prioritiesModel,    tagIdsModel,    showSubtasksModel,    () => state.activeFilters  ],  saveStoredFilters,  { deep: true });onMounted(() => {  window.addEventListener('resize', refreshFilterSummary);  restoreStoredFilters(projectIdModel.value);  state.isStorageReady = true;  saveStoredFilters();});onUnmounted(() => window.removeEventListener('resize', refreshFilterSummary));
</script>
<style scoped>
.task-board-filters :deep(.filter__values) {
  position: fixed;
  z-index: 10001;
  transition: opacity 0.2s ease;
} /* Подсказка UI-kit переносится в body: слой задаётся только фильтрам доски. */
:global(.tooltip-yui-kit__hint[data-testid^='TaskBoardFilters-']) {
  z-index: 10001;
}
.task-board-filters {
  display: flex;
  width: 100%;
  min-width: 0;
  height: 50px;
  align-items: center;
  gap: 5px;
  box-sizing: border-box;
  background: transparent;
}
.task-board-filters__control,
.task-board-filters__filter-group {
  height: 50px;
  padding: 5px;
  box-sizing: border-box;
  border-radius: 5px;
  background: var(--surface-overlay);
}
.task-board-filters__control {
  flex: 0 0 auto;
}
.task-board-filters__control--settings {
  width: 50px;
}
.task-board-filters__control--search {
  width: 263px;
}
.task-board-filters__filter-group {
  display: flex;
  width: fit-content;
  min-width: max-content;
  align-items: center;
  gap: 5px;
}
.task-board-filters__filter-scroll {
  min-width: 0;
  height: 50px;
  flex: 1 1 auto;
  overflow-x: auto;
  overflow-y: hidden;
  overscroll-behavior-inline: contain;
  scrollbar-width: none;
  -ms-overflow-style: none;
}
.task-board-filters__filter-scroll::-webkit-scrollbar {
  width: 0;
  height: 0;
  display: none;
}
.task-board-filters__settings.button-yui-kit {
  width: 40px;
  min-width: 40px;
  height: 40px;
  min-height: 40px;
  padding: 8px;
  justify-content: center;
  border: 0;
  color: var(--text-secondary, var(--text-secondary));
}
.task-board-filters__settings.button-yui-kit:focus-visible,
.task-board-filters__add-filter-button:focus-visible,
.task-board-filters__remove-filter:focus-visible,
.task-board-filters__add-option:focus-visible {
  outline: 2px solid var(--border-hover, var(--border-hover));
  outline-offset: -2px;
}
.task-board-filters__search {
  width: 100%;
  min-width: 0;
}
.task-board-filters__search :deep(.search-yui-kit__dropdown) {
  border-radius: 5px;
}
.task-board-filters__add-filter {
  --width: auto;
  flex: 0 0 auto;
  margin-inline-end: 5px;
}
.task-board-filters__add-filter-button {
  display: flex;
  height: 40px;
  padding: 0 12px;
  align-items: center;
  justify-content: center;
  gap: 8px;
  border: 1px solid var(--border-table, #e7e7e7);
  border-radius: 10px;
  background: transparent;
  color: var(--text-secondary, var(--text-secondary));
  font: inherit;
  font-size: 14px;
  line-height: 18px;
  white-space: nowrap;
  transition: all 0.2s ease;
  cursor: pointer;
}
.task-board-filters__add-filter-button:hover,
.task-board-filters__add-filter-button[aria-expanded='true'] {
  border-color: var(--border-hover, var(--border-hover));
}
.task-board-filters__add-filter :deep(.select-list-yui-kit__list) {
  width: 190px;
  padding: 5px;
  border: 0;
  box-shadow: 0 4px 9.8px 0 #0000000d;
}
.task-board-filters__add-options {
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.task-board-filters__add-option {
  min-height: 36px;
  padding: 8px 10px;
  border: 0;
  border-radius: 5px;
  background: transparent;
  color: var(--text-primary, var(--text-primary));
  font: inherit;
  font-size: 14px;
  text-align: left;
  cursor: pointer;
}
.task-board-filters__add-option:hover,
.task-board-filters__add-option:focus-visible {
  background: var(--action-secondary-hover-bg, #f2f7ff);
}
.task-board-filters__add-empty {
  padding: 10px;
  color: var(--text-secondary, var(--text-secondary));
  font-size: 13px;
  white-space: nowrap;
}
.task-board-filters__filter,
.task-board-filters__filter--project,
.task-board-filters__optional-filter {
  flex: 0 0 auto;
}
.task-board-filters__filter {
  --width: max-content;
  width: max-content;
}
.task-board-filters__filter :deep(.filter__header) {
  height: 40px;
  min-height: 40px;
  box-sizing: border-box;
  border-radius: 10px;
}
.task-board-filters__filter--subtasks :deep(.filter__options) {
  box-sizing: border-box;
  width: 90px;
  min-width: 0;
  max-width: 90px;
}
.task-board-filters__optional-filter {
  position: relative;
}
.task-board-filters__optional-filter :deep(.filter__header) {
  padding-inline-end: 34px;
}
.task-board-filters__remove-filter {
  position: absolute;
  z-index: 2;
  inset-block-start: 50%;
  inset-inline-end: 8px;
  display: inline-flex;
  width: 20px;
  height: 20px;
  padding: 0;
  align-items: center;
  justify-content: center;
  transform: translateY(-50%);
  border: 0;
  border-radius: 4px;
  background: transparent;
  color: var(--text-secondary, var(--text-secondary));
  cursor: pointer;
}
.task-board-filters__remove-filter:hover {
  background: var(--background-light-color, #f0f0f5);
}
</style>
