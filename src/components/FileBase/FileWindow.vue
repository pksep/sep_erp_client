<template>
  <div>
    <Teleport
      :disabled="!props.toolbarTarget"
      :to="props.toolbarTarget ?? 'body'"
    >
      <div class="file-window__toolbar">
        <div
          class="file-window__filters"
          data-tour-id="BaseFile-Filters"
          :class="{ 'file-window__filters_with-search': props.searchInToolbar }"
          :data-testid="props.dataTestid"
        >
          <div
            v-if="$slots['before-search']"
            class="file-window__toolbar-surface"
          >
            <slot name="before-search" />
          </div>

          <div
            v-if="props.searchInToolbar"
            class="file-window__toolbar-surface file-window__toolbar-search"
          >
            <YSearch
              class="file-window__search-input"
              data-tour-id="BaseFile-Search"
              height="40px"
              show-history
              :data-testid="`${props.dataTestid}-Search`"
              :model-value="state.searchData"
              :placeholder="state.data.placeholder"
              @enter="keySearch"
            />
          </div>

          <div
            v-if="$slots['before-filters']"
            class="file-window__toolbar-surface"
          >
            <slot name="before-filters" />
          </div>

          <div class="file-window__toolbar-surface file-window__filter-group">
            <YSwitch
              ref="allFilesLink"
              class="file-window__switch"
              data-tour-id="BaseFile-Switch"
              :data-testid="`${props.dataTestid}-Switch`"
              :default-value="state.defaultCategory"
              :items="state.category"
              :theme="props.searchInToolbar ? 'contrast' : 'default'"
              @change="({ index }) => changeParams('categoryFilter', index)"
            />

            <YDropdown
              ref="fileTypeDropdown"
              class="file-window__dropdown"
              data-tour-id="BaseFile-Dropdown"
              :data-testid="`${props.dataTestid}-Dropdown`"
              :default-option="state.dropdownDefaultValue"
              :options="Object.values(state.fileTypeMap)"
              :style="{ '--file-type-dropdown-width': dropdownListWidth }"
              @change="item => changeParams('typeFile', item)"
            />
          </div>
        </div>
      </div>
    </Teleport>

    <slot
      v-if="props.viewMode === 'grid' && !props.inModal"
      name="before-grid"
    />

    <FileImageList
      v-if="props.viewMode === 'grid' && !props.inModal"
      data-tour-id="BaseFile-Grid"
      :can-move-files="props.canMoveFiles"
      :data-testid="`${props.dataTestid}-Grid`"
      :files="visibleFiles"
      :has-more="fileWindow.state.endOffset < fileWindow.state.totalCount"
      :is-error-fetch="fileWindow.state.isErrorFetch"
      :is-filtered="
        Boolean(
          state.searchData.trim() ||
            state.filterOptions.category ||
            state.filterOptions.typeFile
        )
      "
      :is-loading="fileWindow.state.loader"
      :is-paginating="Boolean(fileWindow.state.loadingDirection)"
      :model-value="state.checkedDocuments"
      :row-offset="fileWindow.state.rowOffset"
      @action="(action, file) => emits('fileAction', action, file)"
      @load-more="fileWindow.loadAdjacent('down')"
      @refresh="unmountRefresh()"
      @update:model-value="setChecked"
      @visible-range="handleGridRange"
    />

    <div
      v-if="props.viewMode === 'grid' && !props.inModal && checkedFiles.length"
      aria-label="Действия с выбранными файлами"
      class="file-window__selection"
      data-tour-id="BaseFile-Selection"
      role="group"
      :aria-busy="props.selectionBusy"
      :data-testid="`${props.dataTestid}-Selection`"
    >
      <div class="file-window__selection-actions">
        <YButton
          data-tour-id="BaseFile-Selection-Download"
          size="medium"
          :data-testid="`${props.dataTestid}-Selection-Download`"
          :disabled="props.selectionBusy"
          @click="emits('downloadSelected', checkedFiles)"
          @keydown.enter.prevent
        >
          <template #left-icon>
            <YIcon height="16" name="download" width="16" />
          </template>
          Скачать
        </YButton>
        <YButton
          v-permission-disabled="{
            resource: 'files.library',
            action: 'archive'
          }"
          data-tour-id="BaseFile-Selection-Archive"
          size="medium"
          :data-testid="`${props.dataTestid}-Selection-Archive`"
          :disabled="props.selectionBusy"
          @click="emits('archiveSelected', checkedFiles)"
          @keydown.enter.prevent
        >
          <template #left-icon>
            <YIcon height="16" name="archive" width="16" />
          </template>
          Архив
        </YButton>
      </div>
      <div class="file-window__selection-summary">
        <span
          aria-live="polite"
          :data-testid="`${props.dataTestid}-Selection-Count`"
        >
          {{ selectionLabel }}
        </span>
        <YButton
          aria-label="Сбросить выбор файлов"
          class="file-window__selection-clear"
          data-tour-id="BaseFile-Selection-Clear"
          size="little"
          type="ghost"
          :data-testid="`${props.dataTestid}-Selection-Clear`"
          :disabled="props.selectionBusy"
          @click="clearSelection()"
          @keydown.enter.prevent
        >
          <YIcon height="16" name="cross-large" width="16" />
        </YButton>
      </div>
    </div>

    <UniTable
      v-if="props.viewMode !== 'grid' || props.inModal"
      data-tour-id="BaseFile-Table"
      translation-prefix="fileTable"
      :class="['file-window__table-wrapper', { 'in-modal': props.inModal }]"
      :data="state.data"
      :data-testid="`${props.dataTestid}-Table`"
      :is-error-fetch="
        props.inModal ? state.isErrorFetch : fileWindow.state.isErrorFetch
      "
      :is-loading="props.inModal ? state.isLoading : fileWindow.state.loader"
      :is-paginating="
        props.inModal
          ? state.isPaginating
          : fileWindow.state.loadingDirection === 'down'
      "
      :show-search="!props.searchInToolbar"
      :use-page-window="!props.inModal"
      @unmount-click="getFilesToClick"
      @unmount-dbl-click="dbPushFile"
      @unmount-refresh="unmountRefresh"
      @unmount-scroll="callPagination"
      @unmount-search="keySearch"
      @unmount-select="setChecked"
    />

    <YButton
      v-if="props.inModal"
      class="button__add"
      data-tour-id="FileWindow-Button-Dobavit-1"
      size="small"
      :data-testid="`${props.dataTestid}-AddButton`"
      :disabled="!state.checkedDocuments.size"
      @click="setSelected"
    >
      <YIcon height="16" name="plus16" width="16" />
      Добавить
    </YButton>
  </div>
</template>
<script setup lang="ts">
import { handleScroll } from '@/utils/pagination';
import { useTablePageWindow } from '@/extensions/use-table-page-window';
import {
  computed,
  onBeforeUnmount,
  onMounted,
  reactive,
  ref,
  useTemplateRef,
  watch
} from 'vue';
import type { Dropdown } from '@pksep/yui';
import { observeElementResize } from '@/utils/observers/shared-element-observers';
import {
  FileType,
  FileCategory,
  ActionEntityTypes,
  ModelDocuments,
  type IPaginationReturnData,
  type QueryPaginationDtoType
} from '@pksep/zod-shared';
import UniTable from '@/UI/UniTable.vue';
import FileImageList from './FileImageList.vue';
import type { IFileFolderMoveResult } from './interfaces/file-folder';
import type { IFileImageCardFile } from './interfaces/file-image-card';
import type {
  IFileDocumentUpdate,
  IPropsFileWindow
} from './interfaces/interfaces';
import { useFileTable } from './extenstions/use-file-table';
import { useRoute } from 'vue-router';
import useFilters from '@/extensions/filters/use-filter';
import {
  getQueryString,
  setQueryString
} from '@/extensions/filters/query-filter-utils';
import useDocuments from '@/api/documents';
import { isClientError } from '@pksep/reqi';
import { showMessage } from '@/utils';

const { fetchFilesByParams, fetchFolderFiles } = useDocuments();

const emits = defineEmits([
  'getFilesToClick',
  'dbPushFile',
  'changeCategoryFilter',
  'setFiles',
  'fileAction',
  'downloadSelected',
  'archiveSelected'
]);

const props = withDefaults(defineProps<IPropsFileWindow>(), {
  inModal: false,
  dataTestid: 'FileWindow',
  selectedDocuments: () => [],
  saveFiltersToQuery: false,
  searchInToolbar: false,
  viewMode: 'list'
});

const route = useRoute();
const { setQueries } = useFilters();
const fileTypeDropdown =
  useTemplateRef<InstanceType<typeof Dropdown>>('fileTypeDropdown');
const dropdownListWidth = ref<string>();

/** Согласует ширину списка с шапкой при растяжении фильтра и изменении окна. */
watch(
  [fileTypeDropdown, () => props.searchInToolbar],
  ([component, searchInToolbar], _previous, onCleanup): void => {
    const root = component?.$el;

    if (!searchInToolbar || !(root instanceof HTMLElement)) return;

    const header = root.querySelector<HTMLElement>(
      '.select-list-yui-kit__current'
    );

    if (!header) return;

    /** Измеряет внешнюю ширину, чтобы рамка и padding списка помещались в неё. */
    const updateListWidth = (): void => {
      // Фактическая ширина учитывает flex-раскладку и минимум 189 px.
      dropdownListWidth.value = `${header.getBoundingClientRect().width}px`;
    };

    updateListWidth();
    onCleanup(observeElementResize(header, updateListWidth));
  },
  { flush: 'post' }
);

const category = ['Все', 'Архив', 'Без связи', 'Без типа'];
const fileTypeMap = {
  '': 'Фильтрация по типу',
  [FileType.MD]: 'Медиа (тип МД)',
  [FileType.KD]: 'Конструкторская документация (тип КД)',
  [FileType.CHZ]: 'Чертежи (тип ЧЖ)',
  [FileType.DXF]: 'DXF',
  [FileType.SD]: 'Сопутствующие документы (тип СД)'
};

/**
 * Возвращает начальный фильтр категории файлов из query.
 * @returns Категория файлов или null для режима "Все".
 */
const getInitialCategory = (): FileCategory | null => {
  // В модальных окнах фильтры страницы не должны влиять на список файлов.
  if (!props.saveFiltersToQuery) return null;

  // Читаем значение категории из query только для страницы базы файлов.
  const queryCategory = getQueryString(route.query.fileCategory);

  // Проверяем, что значение действительно относится к enum категорий файлов.
  return Object.values(FileCategory).includes(queryCategory as FileCategory)
    ? (queryCategory as FileCategory)
    : null;
};

/**
 * Возвращает подпись категории для switch.
 * @param value Значение категории файлов.
 * @returns Подпись пункта switch.
 */
const getCategoryLabel = (value: FileCategory | null): string => {
  // Для пустой категории выбран пункт "Все".
  if (!value) return category[0];

  // Индекс в switch смещен на один, потому что первым идет пункт "Все".
  const index = Object.values(FileCategory).indexOf(value) + 1;

  // Возвращаем найденную подпись или безопасный fallback.
  return category[index] || category[0];
};

/**
 * Возвращает начальный тип файла из query.
 * @returns Тип файла или пустую строку для режима без фильтра.
 */
const getInitialFileType = (): FileType | null => {
  // В модальных окнах фильтры страницы не должны влиять на список файлов.
  if (!props.saveFiltersToQuery) return null;

  // Читаем тип файла из query.
  const queryType = getQueryString(route.query.fileType);

  // Пропускаем только значения, которые есть в enum типов файлов.
  return Object.values(FileType).includes(queryType as FileType)
    ? (queryType as FileType)
    : null;
};

const state = reactive({
  searchData: props.saveFiltersToQuery ? getQueryString(route.query.fileQ) : '',
  targetLink: null,
  searchFileType: '',
  filterOptions: {
    category: getInitialCategory(),
    typeFile: getInitialFileType()
  },
  fileTypeMap,
  currentParam: '',
  isLoading: false,
  isPaginating: false,
  isPaginationError: false,
  isErrorFetch: false,
  isScrolling: false,
  currentPage: 0,
  filesByParamsCount: 0,
  filesByParams: [],
  category,
  defaultCategory: getCategoryLabel(getInitialCategory()),
  dropdownDefaultValue: fileTypeMap[getInitialFileType() || ''],
  selectedDocuments: [],
  checkedDocuments: new Set<number>(),
  selectedFileSnapshots: new Map<number, IFileImageCardFile>(),
  data: {
    type: ActionEntityTypes.document,
    placeholder: 'Поиск по наименованию',
    searchString: props.saveFiltersToQuery
      ? getQueryString(route.query.fileQ)
      : '',
    header: [
      { label: 'number' },
      { label: 'type' },
      { label: 'name' },
      { label: 'date' },
      { label: 'description' }
    ],
    body: []
  }
});

const allFilesLink = ref();

/** Отличает сетку библиотеки от таблицы и модального выбора файлов. */
const isGridView = computed(
  (): boolean => props.viewMode === 'grid' && !props.inModal
);

/** Таблица библиотеки охватывает все файлы независимо от поиска и папки. */
const isGlobalList = computed(
  (): boolean => !props.inModal && props.viewMode === 'list'
);

const FILE_PAGE_SIZE = 100;
const MODAL_FILE_PAGE_SIZE = 250;
const FILE_WINDOW_PAGES = 3;
const removedFiles = reactive(new Set<number>());
const recentUploads = ref<ModelDocuments[]>([]);
const fileWindow = useTablePageWindow({
  pageSize: FILE_PAGE_SIZE,
  maxPages: FILE_WINDOW_PAGES,
  rowKey: (file: ModelDocuments): number => file.id,
  fetchPage: async (
    page,
    {
      folderId,
      query
    }: { folderId?: number; query: Omit<QueryPaginationDtoType, 'page'> }
  ): Promise<IPaginationReturnData<ModelDocuments>> => {
    try {
      const request = { ...query, page };
      const response =
        folderId === undefined
          ? await fetchFilesByParams(request, FILE_PAGE_SIZE)
          : await fetchFolderFiles(folderId, request, FILE_PAGE_SIZE);
      if (!response) throw new Error('Не удалось получить файлы.');

      return { ...response, rows: response.rows.map(file => reactive(file)) };
    } catch (error) {
      if (isClientError(error)) showMessage('', error.message, 'e');
      throw error;
    }
  }
});

const visibleFiles = computed((): ModelDocuments[] => {
  if (props.inModal) return state.filesByParams;
  const active = fileWindow.state.items.filter(
    file => !removedFiles.has(file.id)
  );
  if (!recentUploads.value.length) return active;

  const shown = new Map(active.map(file => [file.id, file]));
  for (const file of recentUploads.value)
    if (!shown.has(file.id)) shown.set(file.id, file);

  return [...shown.values()].slice(0, FILE_PAGE_SIZE * FILE_WINDOW_PAGES);
});

/** Запрашивает соседние страницы по положению в виртуальной сетке. */
const handleGridRange = async ({
  start,
  end
}: {
  start: number;
  end: number;
}): Promise<void> => {
  const { rowOffset, endOffset } = fileWindow.state;
  if (!endOffset) return;

  if (end <= rowOffset) {
    // Быстрый переход по полосе прокрутки может перескочить сразу несколько страниц.
    await fileWindow.showIndex(start);
  } else if (start - rowOffset < 20 && rowOffset > 0) {
    await fileWindow.loadAdjacent('up');
  }
};

/** Начинает выдачу для текущей папки, выбранного вида и снимка фильтров. */
const reloadLibrary = (preserveChanges = false): Promise<void> => {
  if (!preserveChanges) {
    removedFiles.clear();
    recentUploads.value = [];
  }

  return fileWindow.reload({
    folderId: isGlobalList.value ? undefined : props.folderId,
    query: {
      searchString: state.searchData,
      filterOptions: { ...state.filterOptions },
      includeTies: true
    }
  });
};

/** В действие входят выбранные документы всех просмотренных страниц, каждый один раз. */
const checkedFiles = computed((): IFileImageCardFile[] => {
  const files = new Map(state.selectedFileSnapshots);

  // Повторная загрузка страницы пагинации не должна дублировать скачивание файла.
  for (const file of visibleFiles.value) {
    if (file.id != null && state.checkedDocuments.has(file.id))
      files.set(file.id, file);
  }

  return [...files.values()].filter(
    file => file.id != null && state.checkedDocuments.has(file.id)
  );
});

/** Склоняет счётчик для одного файла, нескольких файлов и больших наборов. */
const selectionLabel = computed((): string => {
  const count = checkedFiles.value.length;
  const form = new Intl.PluralRules('ru').select(count);
  const word = form === 'one' ? 'файл' : form === 'few' ? 'файла' : 'файлов';

  return `${form === 'one' ? 'Выбран' : 'Выбрано'} ${count} ${word}`;
});

/** Сбрасывает весь выбор или только успешно обработанные документы. */
const clearSelection = (ids?: readonly number[]): void => {
  // Частичный сброс сохраняет файлы, выбранные уже после запуска операции.
  const next = new Set(state.checkedDocuments);

  if (ids) ids.forEach(id => next.delete(id));
  else next.clear();

  state.checkedDocuments = next;

  // Снимки нужны только выбранным файлам, которых уже нет на текущей странице.
  for (const id of state.selectedFileSnapshots.keys()) {
    if (!next.has(id)) state.selectedFileSnapshots.delete(id);
  }
};

const getFilesToClick = file => {
  const { setActiveStyleClass } = useFileTable(state);
  state.data.body = setActiveStyleClass(state.data.body, file.id);
  emits('getFilesToClick', file);
};

const dbPushFile = file => {
  emits('dbPushFile', file);
};

const updateFilesParams = (): void => {
  if (isGridView.value) {
    state.data.body = [];
    return;
  }

  const { returnData } = useFileTable({
    searchData: state.searchData,
    filesByParams: visibleFiles.value,
    rowOffset: props.inModal ? 0 : fileWindow.state.rowOffset
  });
  state.data = { ...state.data, ...returnData };
  if (props.inModal) {
    ensureModalCheckboxHeader();

    if (state.selectedDocuments.length > 0) {
      const documentsFilter = state.selectedDocuments.map(item => item.id);
      state.data.body = state.data.body.filter(
        item => !documentsFilter.includes(item.id)
      );
    }
  }
};

watch(visibleFiles, updateFilesParams);

/**
 * Добавляет колонку checkbox для модального режима до отрисовки body и skeleton.
 */
const ensureModalCheckboxHeader = (): void => {
  // Колонка выбора нужна только внутри модального окна.
  if (!props.inModal) return;

  // Повторно не добавляем checkbox, чтобы не дублировать колонку.
  if (state.data.header.find(item => item.label === 'checkbox')) return;

  // Header меняем до загрузки данных, чтобы skeleton имел то же число колонок.
  state.data.header = [{ label: 'checkbox' }, ...state.data.header];
};

let filesRequest = 0;

/** Загружает документы в текущей области поиска и применяет только последний запрос. */
const fetchFiles = async (
  filterOptions: {
    typeFile: FileType | null;
    category: FileCategory | null;
  },
  page = state.currentPage
): Promise<boolean> => {
  if (!props.inModal) {
    await reloadLibrary();
    return !fileWindow.state.isErrorFetch;
  }

  const request = ++filesRequest;
  // Скрываем предыдущую ошибку перед новой попыткой загрузки.
  state.isErrorFetch = false;
  state.isPaginationError = false;

  try {
    const query = {
      searchString: state.searchData,
      page,
      filterOptions,
      // Признак принадлежности нужен карточкам сетки в общем наборе файлов.
      ...(!props.inModal ? { includeTies: true } : {})
    };
    const res =
      props.folderId === undefined
        ? await fetchFilesByParams(query, MODAL_FILE_PAGE_SIZE)
        : await fetchFolderFiles(props.folderId, query, MODAL_FILE_PAGE_SIZE);

    // Смена вида или поисковой строки могла запустить запрос в другой области.
    if (request !== filesRequest) return true;

    // Новая выборка заменяет список, следующая порция дополняет уже видимые файлы.
    state.filesByParams =
      page === 0 ? [...res.rows] : state.filesByParams.concat(res.rows);

    state.currentPage = page;
    state.filesByParamsCount = res.count;

    updateFilesParams();
    return true;
  } catch (error) {
    // Ошибка предыдущего вида не должна менять новый список и его пагинацию.
    if (request !== filesRequest) return true;

    // Показываем встроенное состояние ошибки и не очищаем текущие файлы.
    state.isErrorFetch = true;

    if (isClientError(error)) {
      showMessage('', error.message, 'e');
    }

    return false;
  } finally {
    // Более ранний ответ не снимает индикаторы текущего запроса.
    if (request === filesRequest) {
      state.isLoading = false;
      state.isPaginating = false;
    }
  }
};

const getType = (item: string): FileType | null => {
  if (typeof item !== 'string') return null;

  const type = Object.keys(state.fileTypeMap).find(
    key => state.fileTypeMap[key] === item
  );

  return type ? (type as FileType) : null;
};

const getCategory = (index: number): FileCategory | null => {
  if (index === 0) {
    return null;
  }
  return Object.values(FileCategory)[index - 1];
};

const changeParams = async (
  type: 'typeFile' | 'categoryFilter',
  val: string | number
): Promise<void> => {
  if (type === 'typeFile') {
    if (state.filterOptions.category === FileCategory.nonType) {
      state.defaultCategory = state.category[0];
      state.filterOptions.category = getCategory(0);
    }
    state.filterOptions.typeFile = getType(val as string);
    state.dropdownDefaultValue = val as string;
  }

  if (type === 'categoryFilter') {
    const category = getCategory(val as number);
    if (category === FileCategory.nonType) {
      state.dropdownDefaultValue = state.fileTypeMap[''];
      state.filterOptions.typeFile = getType(state.dropdownDefaultValue);
    }
    state.defaultCategory = state.category[val];
    state.filterOptions.category = category;
  }

  emits('changeCategoryFilter', state.filterOptions.category);

  // Сохраняем switch и dropdown фильтры базы файлов в query.
  if (props.saveFiltersToQuery) {
    setQueries({
      fileCategory: state.filterOptions.category || undefined,
      fileType: state.filterOptions.typeFile || undefined,
      filePage: undefined
    });
  }

  clearSelection();
  state.currentPage = 0;

  // Показываем полный skeleton, пока первая страница загружается с новыми фильтрами.
  state.isLoading = true;
  await fetchFiles(state.filterOptions);
};

/** Применяет поиск из таблицы или панели с прежними фильтрами и query. */
const keySearch = async (str: string, force = false): Promise<void> => {
  const hasChanged = str !== state.searchData;
  // Повторный Enter с тем же запросом не должен загружать список заново.
  // При смене вида тот же текст ищется в другой области и требует перезагрузки.
  if (!hasChanged && !force) return;

  // Меняем только поисковую строку, сохраняя выбранные категорию и тип файла.
  state.searchData = str;
  if (props.saveFiltersToQuery && hasChanged) {
    setQueries({
      fileQ: setQueryString(str),
      filePage: undefined
    });
  }
  state.currentPage = 0;

  // Поиск перезагружает первую страницу, поэтому показываем полный skeleton.
  // Новый поисковый текст сбрасывает выбор; смена вида сохраняет чекбоксы.
  if (!props.inModal && hasChanged) clearSelection();
  state.isLoading = true;
  await fetchFiles(state.filterOptions);
};

const clearPagination = (): void => {
  state.filesByParams = [];
  state.filesByParamsCount = 0;
};

/**
 * Загружает следующую страницу файлов и показывает skeleton пагинации.
 */
const paginationFetch = async (): Promise<void> => {
  // Повторные уведомления сетки не должны дублировать запрос или выходить за конец списка.
  if (
    state.isPaginating ||
    state.isLoading ||
    state.isErrorFetch ||
    state.filesByParams.length >= state.filesByParamsCount
  )
    return;

  // Skeleton появляется в конце списка, сохраняя уже видимые карточки и строки.
  state.isPaginating = true;

  // Добавляем следующую страницу к уже загруженным файлам.
  const isLoaded = await fetchFiles(state.filterOptions, state.currentPage + 1);

  // Номер меняется только после успеха, поэтому повтор запрашивает ту же порцию.
  if (!isLoaded) {
    state.isPaginationError = true;
  }
};

/**
 * Повторно загружает текущую страницу файлов после ошибки.
 */
const unmountRefresh = async (fromStart = false): Promise<void> => {
  if (!props.inModal) {
    if (fileWindow.state.isErrorFetch && !fromStart) await fileWindow.retry();
    else await reloadLibrary();
    return;
  }

  // После ошибки догрузки повторяем только следующую порцию, не скрывая готовые карточки.
  if (state.isPaginationError && fromStart !== true) {
    state.isErrorFetch = false;
    await paginationFetch();
    return;
  }

  // После архивации ветки прежние страницы могут содержать уже архивные файлы.
  if (fromStart === true || isGridView.value) {
    state.currentPage = 0;
  }
  // Показываем skeleton до завершения повторного запроса.
  state.isLoading = true;

  // Повторяем запрос с текущим поиском, фильтрами и страницей.
  await fetchFiles(state.filterOptions);
};

/**
 * Обрабатывает scroll таблицы и запускает догрузку при достижении низа.
 * @param event Событие прокрутки таблицы.
 */
const callPagination = async (event: Event): Promise<void> => {
  if (!props.inModal) {
    await fileWindow.handleScroll(event);
    return;
  }

  // handleScroll сам проверяет, нужно ли догружать следующую страницу.
  await handleScroll({
    event,
    fetchFunction: paginationFetch,
    itemsCount: state.filesByParamsCount,
    itemsLength: state.filesByParams.length,
    state: state,
    scrollElement: '.scroll-wrapper__slot'
  });
};

let refreshScheduled = false;
let refreshAfterSelection = false;

/** Обновляет сдвинувшиеся страницы один раз после группы добавлений и удалений. */
const refreshAfterMutation = (): void => {
  if (refreshScheduled) return;
  refreshScheduled = true;

  queueMicrotask((): void => {
    if (!refreshScheduled) return;
    refreshScheduled = false;
    void reloadLibrary(true);
  });
};

/** Удаляет документ из обоих представлений и из набора группового выбора. */
const deleteDocument = (id: number): void => {
  if (!props.inModal) {
    removedFiles.add(id);
    clearSelection([id]);
    const { rowOffset, endOffset, totalCount } = fileWindow.state;
    // У полностью просмотренной выдачи нет границ страниц, которые нужно обновить.
    if (rowOffset || endOffset < totalCount) {
      if (props.selectionBusy) refreshAfterSelection = true;
      else refreshAfterMutation();
    }

    return;
  }

  const isLoaded =
    state.filesByParams.some(item => item.id === id) ||
    state.selectedFileSnapshots.has(id);
  state.data.body = state.data.body.filter(item => item.id !== id);
  state.filesByParams = state.filesByParams.filter(item => item.id !== id);
  clearSelection([id]);
  if (isLoaded && state.filterOptions.category !== FileCategory.ban) {
    state.filesByParamsCount--;
  }
};

/** Применяет явное архивирование с учётом фильтра на момент ответа сервера. */
const applyArchivedDocument = (document: ModelDocuments): void => {
  if (document.id == null) return;

  if (state.filterOptions.category === FileCategory.ban) {
    // Уже архивные файлы остаются видимыми и не восстанавливаются повторным нажатием.
    updateDocument({ ...document, has_ties: false });
    clearSelection([document.id]);
  } else {
    deleteDocument(document.id);
  }
};

/** Убирает файл только из исходной папки, сохраняя его в корне и общей таблице. */
const applyFileMove = (result: IFileFolderMoveResult): void => {
  const isLoaded = visibleFiles.value.some(
    file => file.id === result.document_id
  );

  const selected = state.selectedFileSnapshots.get(result.document_id);
  if (selected) selected.folder_id = result.folder_id;

  if (
    !isGlobalList.value &&
    props.folderId !== undefined &&
    props.folderId !== result.folder_id
  ) {
    // В открытой папке остаются только принадлежащие ей файлы.
    if (isLoaded || !props.inModal) deleteDocument(result.document_id);
    else state.checkedDocuments.delete(result.document_id);
    return;
  }

  const visible = visibleFiles.value.find(
    file => file.id === result.document_id
  );
  if (visible) visible.folder_id = result.folder_id;
};

/** Добавляет загруженные файлы в общий набор и синхронизирует оба вида. */
const addedDocument = (files: ModelDocuments[]): void => {
  if (!props.inModal) {
    if (!files.length) return;
    const { totalCount, endOffset } = fileWindow.state;
    if (
      totalCount > endOffset ||
      visibleFiles.value.length + files.length >
        FILE_PAGE_SIZE * FILE_WINDOW_PAGES
    ) {
      refreshAfterMutation();
    } else {
      recentUploads.value = [...recentUploads.value, ...files];
    }

    return;
  }

  state.filesByParams = state.filesByParams.concat(files);
  state.filesByParamsCount = state.filesByParamsCount + files.length;

  // Подготавливаем строки для текущего или следующего открытия списка.
  updateFilesParams();
};

/**
 * Обновляет загруженный документ и отображаемую строку таблицы.
 */
const updateDocument = (document: IFileDocumentUpdate): void => {
  // Документ без идентификатора нельзя сопоставить с загруженной строкой.
  if (document.id == null) return;

  // Сохраняем текущие данные строки, которые не входят в ответ обновления.
  const visible = visibleFiles.value.find(file => file.id === document.id);
  if (visible) Object.assign(visible, document);
  const selected = state.selectedFileSnapshots.get(document.id);
  if (selected)
    state.selectedFileSnapshots.set(document.id, { ...selected, ...document });

  // Используем существующее преобразование модели в строку таблицы.
  updateFilesParams();

  // После пересборки оставляем обновлённый файл выделенным.
  const { setActiveStyleClass } = useFileTable(state);
  state.data.body = setActiveStyleClass(state.data.body, document.id);
};

/** Сохраняет данные выбранных файлов для групповых действий между страницами. */
const setChecked = (files: Set<number>): void => {
  // После смены страницы серверные строки заменяются, но выбранные документы остаются доступны.
  for (const file of visibleFiles.value) {
    if (file.id != null && files.has(file.id))
      state.selectedFileSnapshots.set(file.id, file);
  }

  state.checkedDocuments = files;
  for (const id of state.selectedFileSnapshots.keys()) {
    if (!files.has(id)) state.selectedFileSnapshots.delete(id);
  }
};

const setSelected = () => {
  const checkedDocuments = [];

  Array.from(state.checkedDocuments).forEach(id => {
    const item = state.data.body.find(item => item.id === id);
    if (item) {
      checkedDocuments.push(item);
    }
  });

  state.data.body = state.data.body.filter(
    doc => !state.checkedDocuments.has(doc.id)
  );

  state.selectedDocuments = [...state.selectedDocuments, ...checkedDocuments];

  emits('setFiles', state.selectedDocuments);
  state.checkedDocuments.clear();
};

watch(
  () => props.viewMode,
  async (): Promise<void> => {
    if (props.inModal) return;

    // Сетка учитывает папку, таблица — всю библиотеку, в том числе без поиска.
    await keySearch(state.searchData, true);
  }
);

/** После массового архивирования перечитывает выдачу один раз. */
watch(
  () => props.selectionBusy,
  (busy): void => {
    if (busy || !refreshAfterSelection) return;

    refreshAfterSelection = false;
    refreshAfterMutation();
  }
);

watch(
  () => props.selectedDocuments,
  () => {
    state.selectedDocuments = props.selectedDocuments;
  }
);

onMounted(async (): Promise<void> => {
  // Старые ссылки с номером страницы открывают начало списка и сохраняют остальные фильтры.
  if (
    props.saveFiltersToQuery &&
    !props.inModal &&
    route.query.filePage !== undefined
  )
    setQueries({ filePage: undefined });

  state.targetLink = allFilesLink.value;
  clearPagination();
  ensureModalCheckboxHeader();

  // При первом открытии таблицы показываем skeleton до получения файлов.
  state.isLoading = true;
  await fetchFiles(state.filterOptions);

  state.selectedDocuments = props.selectedDocuments;
});

/** Поздний ответ закрытой папки не должен менять текущую выборку. */
onBeforeUnmount((): void => {
  filesRequest++;
  refreshScheduled = false;
});

defineExpose({
  applyArchivedDocument,
  applyFileMove,
  clearSelection,
  refresh: unmountRefresh,
  deleteDocument,
  addedDocument,
  updateDocument
});
</script>

<style scoped>
.file-window__toolbar {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  align-items: center;
  gap: 10px;
  margin-bottom: 15px;
}

.file-window__selection {
  position: sticky;
  bottom: 30px;
  z-index: 5;
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
  align-items: center;
  gap: 15px;
  box-sizing: border-box;
  width: 100%;
  margin-top: 15px;
  padding: 15px;
  border: 1px solid var(--border-table);
  border-radius: 10px;
  background: var(--surface-input-primary);
  box-shadow: 0 0 22px 0 #00000012;
  color: var(--text-brand);
}

.file-window__selection-actions {
  grid-column: 2;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
}

.file-window__selection-summary {
  display: flex;
  align-items: center;
  justify-self: end;
  flex-wrap: wrap;
  gap: 10px;
  font-weight: 600;
}

.file-window__selection .file-window__selection-clear {
  justify-content: center;
  width: 32px;
  height: 32px;
  padding: 0;
  color: var(--text-brand);
}

.file-window__table-wrapper {
  display: grid;
  justify-items: center;
  align-items: center;
  align-content: start;
  height: calc(100vh - 350px);
  border-radius: 15px;

  &.in-modal {
    background-color: var(--surface-input-secondary);
    & :deep(th.uni-table__th.uni-table__name) {
      width: 165px;
    }
  }
}

/* Широкие столбцы прокручиваются в штатном ScrollWrapper внутри белого блока. */
.file-window__table-wrapper:not(.in-modal) :deep(.uni-table__table) {
  box-sizing: border-box;
  width: 100%;
  max-width: 100%;
  min-width: 0;
}

.file-window__table-wrapper:not(.in-modal)
  :deep(.scroll-wrapper__horizont-wrapper) {
  min-width: 0;
}

:deep(.uni-table__table) {
  max-height: calc(100vh - 380px);
  padding: 15px;
  padding-right: 6px;
  & th.uni-table__th {
    line-height: 100%;
    height: 66px;
  }
  & td.uni-table__td {
    overflow-wrap: anywhere;
    height: 40px;
  }

  & th.uni-table__th.uni-table__checkbox {
    width: 26px;
  }

  & th.uni-table__th.uni-table__number {
    width: 40px;
  }
  & td.uni-table__td.uni-table__number {
    text-align: center;
  }
  & th.uni-table__th.uni-table__type {
    width: 50px;
  }
  & td.uni-table__td.uni-table__type {
    text-align: center;
  }
  & th.uni-table__th.uni-table__name {
    width: 480px;
  }
  & th.uni-table__th.uni-table__date {
    width: 90px;
  }
  & td.uni-table__td.uni-table__date {
    text-align: center;
  }
  & th.uni-table__th.uni-table__description {
    width: 120px;
  }
  & tr.ava.active {
    background-color: var(--table-surface-avaActive);
  }
}

.file-window__switch {
  gap: 6px;
  height: 36px;
  font-size: 14px;
}

:deep(li.switch-yui-kit-item) {
  width: initial;
}

.file-window__filters {
  display: flex;
  justify-content: space-between;
  min-width: 0;
}

.file-window__filters_with-search {
  align-items: center;
  min-height: 50px;
  flex-wrap: wrap;
  justify-content: flex-start;
  gap: 8px;
}

.file-window__toolbar-surface {
  display: contents;
}

.file-window__filters_with-search .file-window__toolbar-surface {
  display: flex;
  align-items: center;
  align-self: stretch;
  box-sizing: border-box;
  height: 50px;
  padding: 5px;
  border-radius: 5px;
  background: var(--surface-overlay);
}

.file-window__filters_with-search .file-window__filter-group {
  flex: 0 1 auto;
  flex-wrap: wrap;
  gap: 8px;
  min-width: 0;
  max-width: 100%;
  height: auto;
  min-height: 50px;
}

.file-window__toolbar-search {
  flex: 1 1 180px;
  /* Минимальные 155px поля плюс отступы его обёртки по 5px. */
  min-width: calc(155px + 10px);
  max-width: calc(255px + 10px);
}

.file-window__search-input {
  width: 100%;
  min-width: 155px;
  max-width: 255px;
}

.file-window__toolbar-search :deep(.search-yui-kit__input) {
  background-color: var(--surface-input-secondary);
}

.file-window__filters_with-search .file-window__dropdown {
  --width: 280px;
  --background: var(--surface-input-secondary);
  flex: 1 1 180px;
  min-width: 189px;
  max-width: 300px;
  height: 40px;
  margin-left: 0;
}

.file-window__filters_with-search
  .file-window__dropdown
  :deep(.select-list-yui-kit__list) {
  box-sizing: border-box;
  width: var(--file-type-dropdown-width, var(--width));
}

.file-window__filters_with-search
  .file-window__dropdown
  :deep(.select-list-yui-kit__current) {
  width: 100%;
  height: 40px;
  box-sizing: border-box;
  padding-inline: 8px;
}

.file-window__filters_with-search
  .file-window__dropdown
  :deep(.dropdown-yui-kit__text) {
  min-width: 0;
}

.file-window__filters_with-search .file-window__switch {
  box-sizing: border-box;
  flex-shrink: 0;
  flex-wrap: wrap;
  width: max-content;
  max-width: 100%;
  height: auto;
  min-height: 40px;
}

.file-window__filters_with-search
  .file-window__switch
  :deep(.switch-yui-kit-item) {
  box-sizing: border-box;
  height: 24px;
  padding-block: 0;
  padding-inline: 10px;
  white-space: nowrap;
}

.file-window__dropdown {
  --width: 354px;
  margin-left: 15px;
  font-size: 14px;
}

button.button__add {
  margin-top: 10px;
  margin-left: auto;
}

@media screen and (width <= 600px) {
  .file-window__selection {
    grid-template-columns: minmax(0, 1fr);
    gap: 10px;
  }

  .file-window__selection-actions,
  .file-window__selection-summary {
    grid-column: 1;
    justify-self: center;
  }
}

@media screen and (width <= 1300px) {
  :deep(.uni-table__table) {
    width: calc(100vw - 289px);
  }
}
</style>
