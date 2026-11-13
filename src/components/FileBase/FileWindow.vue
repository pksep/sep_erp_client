<template>
  <div>
    <div class="file-window__toolbar">
      <div
        class="file-window__filters"
        data-tour-id="BaseFile-Filters"
        :class="{ 'file-window__filters_with-search': props.searchInToolbar }"
        :data-testid="props.dataTestid"
      >
        <slot name="before-search" />

        <YSearch
          v-if="props.searchInToolbar"
          class="file-window__toolbar-search"
          data-tour-id="BaseFile-Search"
          height="44px"
          show-history
          :data-testid="`${props.dataTestid}-Search`"
          :model-value="state.data.searchString"
          :placeholder="state.data.placeholder"
          @enter="keySearch"
        />

        <slot name="before-filters" />

        <YSwitch
          ref="allFilesLink"
          class="file-window__switch"
          data-tour-id="BaseFile-Switch"
          :data-testid="`${props.dataTestid}-Switch`"
          :default-value="state.defaultCategory"
          :items="state.category"
          @change="({ index }) => changeParams('categoryFilter', index)"
        />

        <YDropdown
          class="file-window__dropdown"
          data-tour-id="BaseFile-Dropdown"
          :data-testid="`${props.dataTestid}-Dropdown`"
          :default-option="state.dropdownDefaultValue"
          :options="Object.values(state.fileTypeMap)"
          @change="item => changeParams('typeFile', item)"
        />
      </div>

      <div
        v-if="
          props.viewMode === 'grid' && !props.inModal && checkedFiles.length
        "
        aria-label="Действия с выбранными файлами"
        class="file-window__selection"
        data-tour-id="BaseFile-Selection"
        role="group"
        :aria-busy="props.selectionBusy"
        :data-testid="`${props.dataTestid}-Selection`"
      >
        <YButton
          size="little"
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
          size="little"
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
        <span
          aria-live="polite"
          :data-testid="`${props.dataTestid}-Selection-Count`"
        >
          {{ selectionLabel }}
        </span>
        <YButton
          aria-label="Сбросить выбор файлов"
          class="file-window__selection-clear"
          size="little"
          type="ghost"
          :data-testid="`${props.dataTestid}-Selection-Clear`"
          :disabled="props.selectionBusy"
          @click="clearSelection()"
          @keydown.enter.prevent
        >
          <YIcon height="16" name="cross-small" width="16" />
        </YButton>
      </div>
    </div>

    <slot
      v-if="props.viewMode === 'grid' && !props.inModal"
      name="before-grid"
    />

    <FileImageList
      v-if="props.viewMode === 'grid' && !props.inModal"
      v-model="state.checkedDocuments"
      data-tour-id="BaseFile-Grid"
      :can-move-files="props.canMoveFiles"
      :data-testid="`${props.dataTestid}-Grid`"
      :files="state.filesByParams"
      :has-more="state.filesByParams.length < state.filesByParamsCount"
      :is-error-fetch="state.isErrorFetch"
      :is-filtered="
        Boolean(
          state.searchData.trim() ||
            state.filterOptions.category ||
            state.filterOptions.typeFile
        )
      "
      :is-loading="state.isLoading"
      :is-paginating="state.isPaginating"
      @action="(action, file) => emits('fileAction', action, file)"
      @load-more="paginationFetch"
      @refresh="state.isPaginationError ? paginationFetch() : unmountRefresh()"
      @scroll="callGridPagination"
    />

    <UniTable
      v-show="props.viewMode !== 'grid' || props.inModal"
      data-tour-id="BaseFile-Table"
      translation-prefix="fileTable"
      :class="['file-window__table-wrapper', { 'in-modal': props.inModal }]"
      :data="state.data"
      :data-testid="`${props.dataTestid}-Table`"
      :is-error-fetch="state.isErrorFetch"
      :is-loading="state.isLoading"
      :is-paginating="state.isPaginating"
      :show-search="!props.searchInToolbar"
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
import { computed, onMounted, reactive, ref, watch } from 'vue';
import {
  FileType,
  FileCategory,
  ActionEntityTypes,
  ModelDocuments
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

/** Табличный поиск охватывает файлы внутри папок и без папки. */
const isGlobalSearch = computed(
  (): boolean =>
    !props.inModal &&
    props.viewMode === 'list' &&
    Boolean(state.searchData.trim())
);

/** В действие входят только выбранные документы текущего списка, каждый один раз. */
const checkedFiles = computed((): IFileImageCardFile[] => {
  const files = new Map<number, IFileImageCardFile>();

  // Повторная загрузка страницы пагинации не должна дублировать скачивание файла.
  for (const file of state.filesByParams) {
    if (file.id != null && state.checkedDocuments.has(file.id))
      files.set(file.id, file);
  }

  return [...files.values()];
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
  const { returnData } = useFileTable(state);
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
const fetchFiles = async (filterOptions: {
  typeFile: FileType | null;
  category: FileCategory | null;
}): Promise<boolean> => {
  const request = ++filesRequest;
  // Скрываем предыдущую ошибку перед новой попыткой загрузки.
  state.isErrorFetch = false;
  state.isPaginationError = false;

  try {
    const query = {
      searchString: state.searchData,
      page: state.currentPage,
      filterOptions,
      // Таблица остаётся смонтированной: при переходе в сетку признак уже загружен.
      ...(!props.inModal ? { includeTies: true } : {}),
      // Только табличный поиск и окно привязки охватывают всю базу файлов.
      ...(!props.inModal &&
      props.folderId === undefined &&
      !isGlobalSearch.value
        ? { rootOnly: true }
        : {})
    };
    const res =
      props.folderId === undefined || isGlobalSearch.value
        ? await fetchFilesByParams(query)
        : await fetchFolderFiles(props.folderId, query);

    // Смена вида или поисковой строки могла запустить запрос в другой области.
    if (request !== filesRequest) return true;

    // Первую страницу заменяем только после успешного ответа, сохраняя старые строки при ошибке.
    state.filesByParams =
      state.currentPage === 0
        ? [...res.rows]
        : state.filesByParams.concat(res.rows);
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
      fileType: state.filterOptions.typeFile || undefined
    });
  }

  state.checkedDocuments.clear();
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
      fileQ: setQueryString(str)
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
  // Кнопка и прокрутка сетки могут сработать одновременно для одной страницы.
  if (state.isPaginating || state.isLoading) return;

  // Догрузка следующей страницы должна показывать skeleton внизу таблицы.
  state.isPaginating = true;
  state.currentPage++;

  // Добавляем следующую страницу к уже загруженным файлам.
  const isLoaded = await fetchFiles(state.filterOptions);

  // Возвращаем страницу назад, если пагинация завершилась ошибкой.
  if (!isLoaded) {
    state.currentPage = Math.max(0, state.currentPage - 1);
    // Сетка должна повторить неудачную догрузку, а не добавить прошлую страницу.
    state.isPaginationError = true;
  }
};

/**
 * Повторно загружает текущую страницу файлов после ошибки.
 */
const unmountRefresh = async (fromStart = false): Promise<void> => {
  // После архивации ветки прежние страницы могут содержать уже архивные файлы.
  if (fromStart === true) state.currentPage = 0;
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

/** Догружает сетку тем же запросом, не обращаясь к скроллеру таблицы. */
const callGridPagination = async (event: Event): Promise<void> => {
  const element = event.target;

  // Не запрашиваем лишние страницы во время поиска или после конца списка.
  if (
    !(element instanceof HTMLElement) ||
    state.isLoading ||
    state.isPaginating ||
    state.isErrorFetch ||
    state.filesByParams.length >= state.filesByParamsCount
  )
    return;

  const remaining =
    element.scrollHeight - element.clientHeight - element.scrollTop;

  // Добавление карточек сохраняет позицию нативной прокрутки даже при смене вида.
  if (remaining < element.clientHeight * 0.15) await paginationFetch();
};

/** Удаляет документ из обоих представлений и из набора группового выбора. */
const deleteDocument = (id: number): void => {
  const isLoaded = state.filesByParams.some(item => item.id === id);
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

/** Убирает перенесённый файл из корня или из открытой исходной папки. */
const applyFileMove = (result: IFileFolderMoveResult): void => {
  const isLoaded = state.filesByParams.some(
    file => file.id === result.document_id
  );

  if (props.folderId !== result.folder_id) {
    // Файлы внутри папок не дублируются в корневом списке библиотеки.
    if (isLoaded) deleteDocument(result.document_id);
    state.checkedDocuments.delete(result.document_id);
    return;
  }

  state.filesByParams = state.filesByParams.map(file =>
    file.id === result.document_id
      ? { ...file, folder_id: result.folder_id }
      : file
  );
};

/** Добавляет загруженные файлы в общий набор и синхронизирует оба вида. */
const addedDocument = (files: ModelDocuments[]): void => {
  state.filesByParams = state.filesByParams.concat(files);
  state.filesByParamsCount = state.filesByParamsCount + files.length;

  // Таблица остаётся смонтированной в режиме сетки и должна увидеть новые строки.
  updateFilesParams();
};

/**
 * Обновляет загруженный документ и отображаемую строку таблицы.
 */
const updateDocument = (document: IFileDocumentUpdate): void => {
  // Документ без идентификатора нельзя сопоставить с загруженной строкой.
  if (document.id == null) return;

  // Сохраняем текущие данные строки, которые не входят в ответ обновления.
  state.filesByParams = state.filesByParams.map(file =>
    file.id === document.id ? { ...file, ...document } : file
  );

  // Используем существующее преобразование модели в строку таблицы.
  updateFilesParams();

  // После пересборки оставляем обновлённый файл выделенным.
  const { setActiveStyleClass } = useFileTable(state);
  state.data.body = setActiveStyleClass(state.data.body, document.id);
};

const setChecked = (files: Set<number>): void => {
  state.checkedDocuments = files;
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
    // Без поискового текста оба вида используют прежнюю область и общий набор.
    if (!props.inModal && state.searchData.trim())
      await keySearch(state.searchData, true);
  }
);

watch(
  () => props.selectedDocuments,
  () => {
    state.selectedDocuments = props.selectedDocuments;
  }
);

onMounted(async (): Promise<void> => {
  state.targetLink = allFilesLink.value;
  clearPagination();
  ensureModalCheckboxHeader();

  // При первом открытии таблицы показываем skeleton до получения файлов.
  state.isLoading = true;
  await fetchFiles(state.filterOptions);

  state.selectedDocuments = props.selectedDocuments;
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
  display: flex;
  align-items: center;
  justify-self: end;
  justify-content: flex-end;
  flex-wrap: wrap;
  gap: 10px;
  color: var(--text-brand);
}

.file-window__selection .file-window__selection-clear {
  justify-content: center;
  width: 30px;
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
  & tr.ban.active {
    background-color: var(--ban-active-color);
  }
  & tr.ava.active {
    background-color: #ffebc1;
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
  flex-wrap: nowrap;
  justify-content: flex-start;
  gap: 8px;
}

.file-window__toolbar-search {
  flex: 1 1 180px;
  min-width: 80px;
}

.file-window__toolbar-search :deep(.search-yui-kit__input) {
  background-color: var(--surface-overlay);
}

.file-window__filters_with-search .file-window__dropdown {
  --width: 280px;
  flex: 1 1 180px;
  width: 180px;
  min-width: 100px;
  margin-left: 0;
}

.file-window__filters_with-search
  .file-window__dropdown
  :deep(.select-list-yui-kit__current) {
  width: 100%;
  padding-inline: 8px;
}

.file-window__filters_with-search
  .file-window__dropdown
  :deep(.dropdown-yui-kit__text) {
  min-width: 0;
}

.file-window__filters_with-search .file-window__switch {
  flex-shrink: 0;
  gap: 2px;
  padding: 4px;
}

.file-window__filters_with-search
  .file-window__switch
  :deep(.switch-yui-kit-item) {
  padding-inline: 6px;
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

@media screen and (width <= 1300px) {
  /* На узком экране действия занимают вторую строку общей панели. */
  .file-window__toolbar:has(.file-window__selection)
    ~ .file-image-list
    :deep(.file-image-list__scroll) {
    max-height: calc(
      var(--file-image-list-max-height, calc(100vh - 380px)) - 40px
    );
  }

  :deep(.uni-table__table) {
    width: calc(100vw - 289px);
  }
}
</style>
