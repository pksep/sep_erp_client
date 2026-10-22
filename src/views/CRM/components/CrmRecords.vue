<template>
  <section
    :key="kind"
    class="crm-records"
    data-testid="CrmRecords"
    :class="{
      'crm-records--deal': kind === 'deal',
      'crm-records--board': kind === 'deal' && view !== 'list'
    }"
  >
    <TaskBoardFilters
      v-if="kind === 'deal'"
      v-model:search="search"
      v-model:view="view"
      aria-label="Поиск и фильтры сделок"
      data-testid="CrmRecords-Filters"
      data-tour-id="CrmRecords-Filters"
      search-placeholder="Поиск по сделке или контакту"
      search-tour-id="CrmRecords-Search"
      view-tour-id="CrmRecords-View"
      :custom-filters="boardFilters"
      :initial-custom-filters="['owner', 'stage', 'amount']"
      @remove-filter="removeBoardFilter"
    >
      <template #filter="{ filter }">
        <YBaseFilter
          v-if="filter === 'owner'"
          v-model="owner"
          class="task-board-filters__filter"
          data-tour-id="CrmRecords-Owner"
          default-option="Не выбран"
          title="Ответственный:"
          :is-posible-to-clear="false"
          :options="ownerOptions"
        />
        <YBaseFilter
          v-else-if="filter === 'stage'"
          v-model="stage"
          class="task-board-filters__filter"
          data-tour-id="CrmRecords-Stage"
          default-option="Не выбрана"
          title="Стадия:"
          :is-posible-to-clear="false"
          :options="stageOptions"
        />
        <CrmAmountFilter
          v-else-if="filter === 'amount'"
          v-model:max="amountMax"
          v-model:min="amountMin"
          style="width: auto"
        />
      </template>
    </TaskBoardFilters>
    <div v-else class="crm-records__toolbar" data-tour-id="CrmRecords-Filters">
      <YBaseFilter
        v-model="owner"
        data-tour-id="CrmRecords-Owner"
        style="width: auto"
        title="Ответственный"
        is-posible-to-clear
        :options="ownerOptions"
      />
    </div>
    <p v-if="error" role="alert">
      {{ error }}
      <YButton :disabled="busy" :size="SizesEnum.small" @click="retry"
        >Повторить</YButton
      >
    </p>
    <div class="crm-records__content">
      <div
        v-if="view === 'list' || kind === 'lead'"
        class="crm-records__table-wrapper"
      >
        <YTable
          class="crm-records__table"
          :column-count="kind === 'deal' ? 5 : 6"
        >
          <template #head>
            <YHeadTableRow v-if="kind === 'deal'">
              <YTableTh data-tour-id="CrmRecords-Column-Deal">Сделка</YTableTh
              ><YTableTh data-tour-id="CrmRecords-Column-Contact"
                >Контакт</YTableTh
              ><YTableTh data-tour-id="CrmRecords-Column-Stage"
                >Стадия</YTableTh
              >
              <TableThSort
                v-model="amountSortDesc"
                data-tour-id="CrmRecords-Column-Amount"
                :disabled="busy"
              >
                Сумма
              </TableThSort>
              <YTableTh data-tour-id="CrmRecords-Column-Owner"
                >Ответственный</YTableTh
              >
            </YHeadTableRow>
            <YHeadTableRow v-else>
              <YTableTh data-tour-id="CrmRecords-Column-Name">ФИО</YTableTh
              ><YTableTh data-tour-id="CrmRecords-Column-Organization"
                >Организация</YTableTh
              ><YTableTh data-tour-id="CrmRecords-Column-Phone"
                >Телефон</YTableTh
              ><YTableTh data-tour-id="CrmRecords-Column-Website"
                >Веб-сайт</YTableTh
              ><YTableTh data-tour-id="CrmRecords-Column-Email">Email</YTableTh
              ><YTableTh data-tour-id="CrmRecords-Column-Owner"
                >Ответственный</YTableTh
              >
            </YHeadTableRow>
          </template>
          <template v-if="kind === 'lead'" #search>
            <YSearch
              v-model="search"
              class="crm-records__search"
              data-tour-id="CrmRecords-Search"
              placeholder="Поиск по ФИО или организации"
            />
          </template>
          <template #body>
            <template v-if="busy && !appending">
              <YTableRow
                v-for="row in 8"
                :key="row"
                data-testid="CrmRecords-SkeletonRow"
              >
                <YTableTd
                  v-for="column in kind === 'deal' ? 5 : 6"
                  :key="column"
                >
                  <YSkeleton class="crm-records__skeleton" />
                </YTableTd>
              </YTableRow>
            </template>
            <template v-else>
              <YTableRow
                v-for="record in rows"
                :key="record.id"
                :data-testid="`CrmRecord-${record.id}`"
                @click="openRecord(record)"
              >
                <YTableTd
                  ><button
                    class="crm-records__title"
                    type="button"
                    @click.stop="openRecord(record)"
                  >
                    {{ recordTitle(record) }}
                  </button></YTableTd
                >
                <template v-if="kind === 'deal'">
                  <YTableTd @click.stop>
                    <CrmContactLink
                      v-if="record.contact"
                      :contact="record.contact"
                      @updated="load(false)"
                    />
                    <template v-else>{{
                      record.contact?.label || '—'
                    }}</template>
                  </YTableTd>
                  <YTableTd @click.stop
                    ><CrmStageSelect
                      :key="`${record.id}:${record.version}:${dropdownGeneration}`"
                      class="crm-records__stage"
                      :editable="
                        Boolean(access?.update) && !moving.has(record.id)
                      "
                      :stage="record.data.sales_stage"
                      @change="value => changeStage(record, value)"
                  /></YTableTd>
                  <YTableTd>{{ formatCrmAmount(record.data.amount) }}</YTableTd>
                  <YTableTd>{{ record.owner?.label || '—' }}</YTableTd>
                </template>
                <template v-else>
                  <YTableTd>{{ record.data.company || '—' }}</YTableTd
                  ><YTableTd>{{ record.data.phone || '—' }}</YTableTd
                  ><YTableTd>{{ record.data.website || '—' }}</YTableTd
                  ><YTableTd>{{ record.data.email || '—' }}</YTableTd
                  ><YTableTd>{{ record.owner?.label || '—' }}</YTableTd>
                </template>
              </YTableRow>
              <YTableRow v-if="!rows.length && !busy"
                ><YTableTd :colspan="kind === 'deal' ? 5 : 6">{{
                  error ? 'Не удалось загрузить записи' : 'Записи не найдены'
                }}</YTableTd></YTableRow
              >
            </template>
            <YTableRow
              v-if="appending"
              data-testid="CrmRecords-PaginationSkeleton"
            >
              <YTableTd v-for="column in kind === 'deal' ? 5 : 6" :key="column">
                <YSkeleton class="crm-records__skeleton" />
              </YTableTd>
            </YTableRow>
          </template>
        </YTable>
      </div>
      <template v-else>
        <div
          ref="board"
          class="crm-records__kanban kanban-scroll"
          data-testid="CrmKanban"
          data-tour-id="CrmRecords-Board"
          @wheel.capture="dragScroll.handleWheel"
        >
          <KanbanColumn
            v-for="column in CRM_STAGES"
            :key="column.value"
            :data-crm-stage="column.value"
          >
            <KanbanColumnHeader
              :count="total(column.value).count"
              :data-testid="`CrmHeader-${column.value}`"
              :style="
                columnColor(column.value)
                  ? {
                      borderBottom: `3px solid ${columnColor(column.value)}`
                    }
                  : {}
              "
              :title="column.label"
            >
              <template #actions>
                <div
                  v-if="access?.update || access?.create"
                  class="board-column__actions"
                >
                  <button
                    v-if="access?.update"
                    class="board-column__action-btn"
                    data-tour-id="CrmRecords-ColumnColor"
                    type="button"
                    :aria-expanded="columnMenu === column.value"
                    :aria-label="`Цвет колонки ${column.label}`"
                    @click.stop="toggleColumnMenu(column.value)"
                  >
                    <YIcon
                      :height="16"
                      :name="IconNameEnum.moreVertical"
                      :width="16"
                    />
                  </button>
                  <button
                    v-if="access?.create"
                    class="board-column__action-btn"
                    data-tour-id="CrmRecords-ColumnAdd"
                    type="button"
                    :aria-label="`Добавить сделку: ${column.label}`"
                    :data-testid="`CrmColumnAdd-${column.value}`"
                    @click.stop="createRecord(column.value)"
                  >
                    <YIcon :height="16" :name="IconNameEnum.plus" :width="16" />
                  </button>
                </div>
              </template>
            </KanbanColumnHeader>
            <KanbanColumnHeader
              class="crm-records__total"
              :data-testid="`CrmTotal-${column.value}`"
            >
              <BaseTitle>
                {{ formatCrmAmount(total(column.value).amount) }}
              </BaseTitle>
            </KanbanColumnHeader>
            <KanbanColumnSettings
              v-if="columnMenu === column.value"
              data-testid="CrmColumnSettings"
              :aria-busy="savingColors.has(column.value)"
              :color="columnColor(column.value)"
              :disabled="!access?.update || savingColors.has(column.value)"
              @color="value => changeColumnColor(column.value, value)"
            >
              <p v-if="colorError" role="alert">{{ colorError }}</p>
            </KanbanColumnSettings>
            <KanbanColumnBody
              :class="{
                'board-column__body--drag-over': dropStage === column.value
              }"
            >
              <div
                v-for="record in rows.filter(
                  item => item.data.sales_stage === column.value
                )"
                :key="record.id"
                class="task-card-wrapper"
              >
                <TaskCard
                  class="crm-records__card"
                  assignees-read-only
                  draggable="false"
                  hide-bottom
                  :assignee-ids="record.owner ? [String(record.owner.id)] : []"
                  :class="{
                    'crm-records__card--dragging': dragged?.id === record.id
                  }"
                  :data-testid="`CrmCard-${record.id}`"
                  :number="
                    String(record.data.invoiceNumber || `CRM-${record.id}`)
                  "
                  :title="recordTitle(record)"
                  :users="cardUsers"
                  @click="openRecord(record)"
                  @dragstart.stop.prevent
                  @pointerdown="startDrag($event, record)"
                />
              </div>
            </KanbanColumnBody>
          </KanbanColumn>
        </div>
      </template>
      <footer
        v-if="view === 'list' || kind === 'lead' || rows.length < count"
        class="crm-records__footer"
      >
        <YButton
          v-if="rows.length < count"
          data-tour-id="CrmRecords-More"
          :disabled="busy"
          :size="SizesEnum.small"
          @click="load(true)"
          >Показать ещё</YButton
        >
        <CrmExcelExport
          v-if="view === 'list' || kind === 'lead'"
          data-tour-id="CrmRecords-Export"
          :disabled="busy || Boolean(error) || !access?.view || !listQuery"
          :filters="listQuery"
          :kind="kind"
        />
        <YButton
          v-if="access?.create && (view === 'list' || kind === 'lead')"
          data-tour-id="CrmRecords-Add"
          :size="SizesEnum.small"
          :type="ButtonTypeEnum.primary"
          @click="createRecord()"
          >{{
            kind === 'deal' ? 'Добавить сделку' : 'Добавить обращение'
          }}</YButton
        >
      </footer>
    </div>
    <CrmRecordEditor
      v-if="editorOpen && access"
      :key="selected?.id || (sourceRecord ? `copy-${sourceRecord.id}` : 'new')"
      ref="editor"
      :access="access"
      :initial-stage="initialStage"
      :kind="kind"
      :record="selected"
      :source-record="sourceRecord"
      :users="users"
      @close="closeEditor"
      @duplicate="duplicateRecord"
      @saved="saved"
      @updated="updated"
    />
  </section>
</template>

<script setup lang="ts">
import TaskBoardFilters from '@/views/TaskBoard/TaskBoardFilters.vue';
import TableThSort from '@/UI/Table/TableThSort.vue';
import CrmContactLink from '../CrmContactLink.vue';
import BaseTitle from '@/UI/Labels/BaseTitle.vue';
import TaskCard from '@/views/TaskBoard/TaskCard.vue';
import CrmExcelExport from '../CrmExcelExport.vue';
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import {
  useRoute,
  useRouter,
  onBeforeRouteLeave,
  onBeforeRouteUpdate
} from 'vue-router';
import {
  SizesEnum,
  BaseFilter as YBaseFilter,
  Button as YButton,
  ButtonTypeEnum,
  Icon as YIcon,
  IconNameEnum,
  Search as YSearch,
  Skeleton as YSkeleton,
  Table as YTable,
  TableRow as YTableRow,
  TableTh as YTableTh,
  TableTd as YTableTd,
  HeadTableRow as YHeadTableRow
} from '@pksep/yui';
import {
  KanbanColumn,
  KanbanColumnHeader,
  KanbanColumnSettings,
  KanbanColumnBody,
  useKanbanPointerDrag,
  useKanbanDragScroll
} from '@pksep/erp-widgets';
import '@pksep/erp-widgets/styles';
import {
  CRM_STAGES,
  crmListQuerySchema,
  crmStageSchema,
  type CrmAccess,
  type CrmListQuery,
  type CrmRecord,
  type CrmReference,
  type CrmStage,
  type CrmColumnAppearance,
  type CrmStageTotal
} from '@pksep/crm-contracts';
import { crmApi } from '../api/crm-api';
import { formatCrmAmount, recordTitle } from '../form/record-data';
import type {
  CrmBoardUserOption,
  CrmRecordListProps,
  CrmRecordEditorHandle
} from '../interface/crm-workspace';
import CrmRecordEditor from './CrmRecordEditor.vue';
import CrmAmountFilter from './CrmAmountFilter.vue';
import CrmStageSelect from './CrmStageSelect.vue';

const props = defineProps<CrmRecordListProps>();
const route = useRoute();
const router = useRouter();
const rows = ref<CrmRecord[]>([]);
const totals = ref<CrmStageTotal[]>([]);
const count = ref(0);
const search = ref('');
const owner = ref<string | string[]>('');
const stage = ref<string | string[]>('');
const amountMin = ref('');
const amountMax = ref('');
const dropdownGeneration = ref(0);
const view = ref<'list' | 'cards'>('list');
const amountSortDesc = ref<boolean | undefined>();
const access = ref<CrmAccess | null>(null);
const users = ref<CrmReference[]>([]);
const columnColors = ref<CrmColumnAppearance[]>([]);
const columnMenu = ref<CrmStage | null>(null);
const savingColors = ref(new Set<CrmStage>());
const colorError = ref('');
const busy = ref(false);
const appending = ref(false);
const error = ref('');
const selected = ref<CrmRecord | null>(null);
const sourceRecord = ref<CrmRecord | null>(null);
const initialStage = ref<CrmStage>();
const editorOpen = ref(false);
const editor = ref<CrmRecordEditorHandle | null>(null);
const moving = ref(new Set<number>());
const board = ref<HTMLElement | null>(null);
const dragged = ref<CrmRecord | null>(null);
const dropStage = ref<CrmStage | null>(null);
const stageOptions = CRM_STAGES.map(item => ({
  key: item.value,
  value: item.label
}));
const ownerOptions = computed(() =>
  users.value.map(user => ({ key: String(user.id), value: user.label }))
);
const boardFilters = [
  { key: 'owner', label: 'Ответственный' },
  { key: 'stage', label: 'Стадия' },
  { key: 'amount', label: 'Сумма' }
];

const cardUsers = computed<CrmBoardUserOption[]>(() =>
  users.value.map(user => ({
    key: String(user.id),
    value: user.label,
    hint: user.label,
    fullName: user.label,
    serviceNumber: '',
    image: null
  }))
);

/** Удаление штатного фильтра доски очищает его прежние условия CRM. */
function removeBoardFilter(filter: string): void {
  if (filter === 'owner') owner.value = '';
  if (filter === 'stage') stage.value = '';
  if (filter === 'amount') clearAmount();
}

const listQueryResult = computed(() =>
  crmListQuerySchema.safeParse({
    search: search.value,
    ownerId: filterValue(owner.value) || undefined,
    stage:
      props.kind === 'deal' ? filterValue(stage.value) || undefined : undefined,
    amountMin:
      props.kind === 'deal'
        ? amountMin.value.replace(',', '.') || undefined
        : undefined,
    amountMax:
      props.kind === 'deal'
        ? amountMax.value.replace(',', '.') || undefined
        : undefined,
    amountOrder:
      props.kind === 'deal' && amountSortDesc.value !== undefined
        ? amountSortDesc.value
          ? 'desc'
          : 'asc'
        : undefined,
    page: 0,
    limit: 100
  })
);
const listQuery = computed<CrmListQuery | null>(() =>
  listQueryResult.value.success ? listQueryResult.value.data : null
);
let generation = 0;
let page = 0;
let timer: ReturnType<typeof setTimeout> | undefined;
let active = true;
let editorGeneration = 0;

/** Нормализует одиночный фильтр YUI; мультивыбор здесь не используется. */
function filterValue(value: string | string[]): string {
  return Array.isArray(value) ? value[0] || '' : value;
}

/** Запрос и суммы обновляются вместе, устаревший поиск не подменяет новый. */
async function load(append: boolean): Promise<void> {
  if (append && busy.value) return;
  const requestGeneration = ++generation;
  const requestedPage = append ? page + 1 : 0;
  busy.value = true;
  appending.value = append;
  error.value = '';
  try {
    const parsed = listQueryResult.value;
    if (!parsed.success)
      throw new Error(parsed.error.issues[0]?.message || 'Проверьте фильтры');
    const result = await crmApi.list(props.kind, {
      ...parsed.data,
      page: requestedPage
    });
    if (!active || requestGeneration !== generation) return;
    rows.value = append
      ? [
          ...new Map(
            [...rows.value, ...result.rows].map(record => [record.id, record])
          ).values()
        ]
      : result.rows;
    totals.value = result.totals;
    count.value = result.count;
    page = requestedPage;
  } catch (cause) {
    if (active && requestGeneration === generation) {
      error.value =
        cause instanceof Error ? cause.message : 'Не удалось загрузить записи';
      if (!append) {
        rows.value = [];
        totals.value = [];
        count.value = 0;
      }
    }
  } finally {
    if (active && requestGeneration === generation) {
      busy.value = false;
      appending.value = false;
    }
  }
}

/** Поиск и каждый фильтр сбрасывают пагинацию после короткой паузы ввода. */
function scheduleLoad(): void {
  pointerDrag.cancel();
  clearTimeout(timer);
  generation += 1;
  timer = setTimeout(() => {
    void load(false);
  }, 250);
}

/** Сбрасывает оба края встроенного фильтра суммы. */
function clearAmount(): void {
  amountMin.value = '';
  amountMax.value = '';
}

/** Сумма берётся по всей серверной выборке, а не по загруженным карточкам. */
function total(value: CrmStage): CrmStageTotal {
  return (
    totals.value.find(item => item.stage === value) || {
      stage: value,
      count: 0,
      amount: '0'
    }
  );
}

/** Оформление стадии отделено от её значения и фильтрованной стоимости. */
function columnColor(stage: CrmStage): string {
  return columnColors.value.find(item => item.stage === stage)?.color || '';
}

/** Открывает то же меню палитры, что Проекты, без управления составом стадий. */
function toggleColumnMenu(stage: CrmStage): void {
  colorError.value = '';
  columnMenu.value = columnMenu.value === stage ? null : stage;
}

/** Закрывает меню без записи при клике вне него или смене вида. */
function closeColumnMenu(): void {
  columnMenu.value = null;
}

/** Escape закрывает палитру, сохраняя прежнюю обработку переноса карточки. */
function closeColumnMenuOnEscape(event: KeyboardEvent): void {
  if (event.key === 'Escape') closeColumnMenu();
}

/** Сохраняет общий цвет после ответа сервера; повторный выбор сбрасывает его. */
async function changeColumnColor(
  stage: CrmStage,
  color: string
): Promise<void> {
  if (!access.value?.update || savingColors.value.has(stage)) return;

  savingColors.value.add(stage);
  colorError.value = '';

  try {
    const saved = await crmApi.setColumnColor(
      stage,
      columnColor(stage) === color ? '' : color
    );
    if (!active) return;

    columnColors.value = [
      ...columnColors.value.filter(item => item.stage !== saved.stage),
      saved
    ];
  } catch (cause) {
    if (active)
      colorError.value =
        cause instanceof Error
          ? cause.message
          : 'Не удалось изменить цвет колонки';
  } finally {
    savingColors.value.delete(stage);
  }
}

/** Новая запись появляется только после успешного сохранения модального окна. */
function createRecord(stage?: CrmStage): void {
  if (!access.value?.create) return;

  editorGeneration += 1;
  selected.value = null;
  sourceRecord.value = null;
  initialStage.value = props.kind === 'deal' ? stage : undefined;
  editorOpen.value = true;
}

/** Перед редактированием загружает актуальную версию выбранной записи. */
async function openRecord(record: Pick<CrmRecord, 'id'>): Promise<void> {
  const requested = ++editorGeneration;
  try {
    const value = await crmApi.get(props.kind, record.id);
    if (!active || requested !== editorGeneration) return;
    sourceRecord.value = null;
    selected.value = value;
    editorOpen.value = true;
  } catch (cause) {
    if (active && requested === editorGeneration)
      error.value =
        cause instanceof Error ? cause.message : 'Не удалось открыть запись';
  }
}

/** Закрывает окно и убирает только ссылку на выбранную сделку. */
function closeEditor(): void {
  editorOpen.value = false;
  editorGeneration += 1;

  if (route?.query[props.kind]) {
    const query = { ...route.query };
    delete query[props.kind];
    void router?.replace({ query });
  }
}

/** Открывает копию в черновике без немедленного создания записи. */
function duplicateRecord(): void {
  if (!access.value?.create || !selected.value) return;

  sourceRecord.value = selected.value;
  selected.value = null;
  editorGeneration += 1;
}

/** Открывает доступную сделку из ссылки через штатный серверный запрос. */
async function openLinkedRecord(): Promise<void> {
  const id = Number(route?.query[props.kind]);
  if (!access.value?.view || !Number.isSafeInteger(id) || id <= 0) return;

  await openRecord({ id });
}

watch(
  () => route?.query[props.kind],
  (): void => {
    void openLinkedRecord();
  }
);

/** Обновляет фильтрованную выборку после сохранения формы. */
async function saved(): Promise<void> {
  closeEditor();
  await load(false);
}

/** Подтверждённая версия обновляет таблицу и историю, сохраняя открытый черновик. */
function updated(record: CrmRecord): void {
  if (!editorOpen.value || selected.value?.id !== record.id) return;
  selected.value = record;
  void load(false);
}

if (route) {
  onBeforeRouteLeave(
    async (): Promise<boolean> => (await editor.value?.flushChanges()) !== false
  );
  onBeforeRouteUpdate(
    async (to, from): Promise<boolean> =>
      to.query[props.kind] === from.query[props.kind] ||
      (await editor.value?.flushChanges()) !== false
  );
}

/** Смена стадии не обновляет интерфейс до успешной записи на сервере. */
async function changeStage(record: CrmRecord, value: string): Promise<void> {
  const parsed = crmStageSchema.safeParse(value);
  if (
    !parsed.success ||
    !access.value?.update ||
    moving.value.has(record.id) ||
    parsed.data === record.data.sales_stage
  )
    return;
  moving.value.add(record.id);
  error.value = '';
  try {
    await crmApi.stage(record, parsed.data, crypto.randomUUID());
    await load(false);
  } catch (cause) {
    const message =
      cause instanceof Error ? cause.message : 'Не удалось изменить стадию';
    await load(false);
    error.value = message;
  } finally {
    moving.value.delete(record.id);
    dropdownGeneration.value += 1;
  }
}

/** Находит фиксированную колонку под курсором, включая её пустую область. */
function pointerTarget(x: number, y: number): void {
  dragScroll.update(x, y);
  const column = document
    .elementFromPoint(x, y)
    ?.closest<HTMLElement>('[data-crm-stage]');
  const parsed = crmStageSchema.safeParse(column?.dataset.crmStage);

  dropStage.value =
    column && board.value?.contains(column) && parsed.success
      ? parsed.data
      : null;
}

const dragScroll = useKanbanDragScroll({
  getColumns: (): HTMLElement | null => board.value,
  isDragging: (): boolean => Boolean(dragged.value),
  isWheelDragging: (): boolean => Boolean(dragged.value),
  isHorizontal: (): boolean => true,
  getViewport: (x, y, columns): HTMLElement | null => {
    const column = document
      .elementFromPoint(x, y)
      ?.closest<HTMLElement>('[data-crm-stage]');

    return column && columns.contains(column)
      ? column.querySelector<HTMLElement>('.board-column__body')
      : null;
  }
});

// Тот же обработчик, что в проектах: preview, порог движения, Escape и защита клика.
const pointerDrag = useKanbanPointerDrag({
  onMove: pointerTarget,
  onDrop: (): void => {
    if (dragged.value && dropStage.value)
      void changeStage(dragged.value, dropStage.value);
  },
  onEnd: (): void => {
    dragScroll.stop();
    dragged.value = null;
    dropStage.value = null;
  }
});

/** Разрешает перенос доступной сделки; вложенные элементы обрабатывает общий hook. */
function startDrag(event: PointerEvent, record: CrmRecord): void {
  if (!access.value?.update || busy.value || moving.value.has(record.id))
    return;

  pointerDrag.start(event, (): void => {
    dragScroll.resetWheel();
    dragged.value = record;
  });
}

watch(view, (): void => pointerDrag.cancel());

watch(
  [search, owner, stage, amountMin, amountMax, amountSortDesc],
  scheduleLoad
);
watch(
  () => props.kind,
  () => {
    editorGeneration += 1;
    rows.value = [];
    totals.value = [];
    count.value = 0;
    search.value = '';
    owner.value = '';
    stage.value = '';
    clearAmount();
    view.value = 'list';
    amountSortDesc.value = undefined;
    editorOpen.value = false;
    scheduleLoad();
  }
);

/** Повторяет загрузку прав после ошибки первого открытия, затем загружает записи. */
async function retry(): Promise<void> {
  if (access.value) {
    await load(false);
    return;
  }
  busy.value = true;
  error.value = '';
  try {
    const options = await crmApi.options();
    if (!active) return;
    access.value = options.access;
    users.value = options.users;
    columnColors.value = options.columns || [];
    await load(false);
    await openLinkedRecord();
  } catch (cause) {
    if (active)
      error.value = cause instanceof Error ? cause.message : 'CRM недоступна';
  } finally {
    if (active) busy.value = false;
  }
}

watch(view, closeColumnMenu);

onMounted((): void => {
  document.addEventListener('click', closeColumnMenu);
  document.addEventListener('keydown', closeColumnMenuOnEscape);
  void retry();
});
onUnmounted(() => {
  document.removeEventListener('click', closeColumnMenu);
  document.removeEventListener('keydown', closeColumnMenuOnEscape);
  active = false;
  generation += 1;
  editorGeneration += 1;
  clearTimeout(timer);
});
</script>

<style scoped>
.crm-records {
  display: flex;
  flex-direction: column;
  min-height: 0;
  gap: 15px;
}
.crm-records--board,
.crm-records--board .crm-records__content {
  gap: 5px;
}
.crm-records__toolbar,
.crm-records__footer {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}
.crm-records--deal .crm-records__toolbar {
  justify-content: flex-end;
}
.crm-records__board-search {
  display: flex;
  align-items: center;
  gap: 12px;
}
.crm-records__board-search > :first-child {
  flex: 1;
}
.crm-records__card--dragging {
  opacity: 0.4;
}
.crm-records__total {
  justify-content: center;
  background: transparent;
  box-shadow: none;
  height: auto;
  padding: 0;
  margin-top: 8px;
}
.crm-records__owner {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.crm-records__content {
  position: relative;
  display: flex;
  flex-direction: column;
  min-width: 0;
  gap: 15px;
}
.crm-records__table-wrapper {
  min-width: 0;
  padding: 10px;
  background-color: var(--surface-overlay);
  border-radius: 10px;
}
:global(
    .crm-records__content:has(
        .table-excel-export-control__column-selection_side-panel
      )
      > :is(
        .crm-records__table-wrapper,
        .crm-records__kanban,
        .crm-records__footer
      )
  ) {
  margin-right: 327px;
}
.crm-records__table {
  min-height: 300px;
  height: calc(100vh - 300px);
  width: 100%;
}
.crm-records__table :deep(th) {
  width: 180px;
  --th-horizontal-padding: 3px;
  hyphens: auto;
  overflow-wrap: anywhere;
}
.crm-records__table :deep(th:not(.table__search-th)) {
  height: 66px;
}
.crm-records__table :deep([data-tour-id='CrmRecords-Column-Amount']) {
  width: 100px;
}
.crm-records__table :deep([data-tour-id='CrmRecords-Column-Phone']) {
  width: 140px;
}
.crm-records__table :deep(td) {
  hyphens: auto;
  overflow-wrap: anywhere;
}
.crm-records__title {
  display: flex;
  align-items: center;
  min-height: 76px;
  width: 100%;
  padding: 0;
  text-align: left;
  border: 0;
  background: transparent;
  color: var(--text-primary);
  cursor: pointer;
  font: inherit;
  overflow-wrap: anywhere;
}
.crm-records__title:hover {
  color: var(--text-accent);
}
.crm-records__kanban {
  display: flex;
  gap: 12px;
  overflow-x: auto;
  overflow-y: hidden;
  height: calc(100vh - 265px);
  min-height: 300px;
  padding-bottom: 4px;
}
.crm-records__kanban :deep(.board-column) {
  gap: 0;
}
.crm-records__content:not(:has(.crm-records__footer)) .crm-records__kanban {
  height: calc(100vh - 220px);
}
.crm-records__search {
  max-width: 580px;
}
.crm-records__footer {
  justify-content: flex-end;
}
.crm-records__stage {
  width: max-content;
  max-width: 100%;
}
.crm-records__skeleton {
  min-height: 76px;
  width: 100%;
}
</style>
