<template>
  <YTable
    ref="table"
    class="workload-table"
    :aria-busy="isLoading || isRefreshing"
    :data-testid
    :is-error="props.isFetchError"
    @error-handler="unmountRefresh"
  >
    <template #head>
      <YHeadTableRow
        class="workload-table__head-row"
        :data-testid="`${dataTestid}-HeadRow`"
      >
        <YTableTh
          class="workload-table__th workload-table__th_operation"
          :data-testid="`${dataTestid}-HeadRow-ThOperation`"
          :data-tour-id="
            type === StockOrderType.metall
              ? 'WorkloadTable-Th-Equipment'
              : 'WorkloadTable-Th-Executer'
          "
        >
          {{ executerLabel }}
        </YTableTh>

        <YTableTh
          class="workload-table__th workload-table__th_number"
          :data-testid="`${dataTestid}-HeadRow-ThNumber`"
          :data-tour-id="
            type === StockOrderType.metall
              ? 'WorkloadTable-Th-EquipmentNumber'
              : 'WorkloadTable-Th-ExecuterNumber'
          "
        >
          №
        </YTableTh>

        <YTableTh
          class="workload-table__th workload-table__th_executer"
          :data-testid="`${dataTestid}-HeadRow-ThExecuter`"
          :data-tour-id="
            type === StockOrderType.metall
              ? 'WorkloadTable-Th-EquipmentOperation'
              : 'WorkloadTable-Th-ExecuterOperation'
          "
        >
          {{ type === StockOrderType.ass ? 'Операция / Проект' : 'Операция' }}
        </YTableTh>

        <YTableTh
          class="workload-table__th workload-table__th_debt workload-table__th_past"
          :data-testid="`${dataTestid}-HeadRow-ThDate`"
          :data-tour-id="`WorkloadTable-Th-Debt`"
        >
          Задолженность
        </YTableTh>

        <YTableTh
          v-for="(date, idx) in datesArray"
          :key="date"
          class="workload-table__th workload-table__th_date"
          :class="[
            {
              'workload-table__th_past':
                new Date(date) < new Date() && !(getLocalDate(date) === today),
              'workload-table__th_first-date': idx === 0,
              'workload-table__th_weekend': isWorkloadWeekend(date)
            }
          ]"
          :data-testid="`${dataTestid}-HeadRow-ThDate`"
          :data-tour-id="
            type === StockOrderType.metall
              ? `WorkloadTable-Th-EquipmentDate-${idx}`
              : `WorkloadTable-Th-ExecuterDate-${idx}`
          "
          :data-workload-date="date"
        >
          <YSkeleton
            v-if="pendingDateSet.has(date)"
            aria-hidden="true"
            class="workload-table__skeleton"
            :data-testid="`${dataTestid}-PendingHeadDate-${date}`"
          />

          <template v-else>
            {{ getWorkloadWeekday(date) }}<br />
            {{ getLocalDate(date) }}

            <template v-if="getLocalDate(date) === today">
              <br />
              (сегодня)
            </template>
          </template>
        </YTableTh>

        <YTableTh
          v-if="canPaginate"
          class="workload-table__th workload-table__th_pagination"
          data-tour-id="WorkloadTable-Pagination"
          :data-testid="`${dataTestid}-Pagination`"
        >
          <div
            v-if="!isPaginating && !isPaginationError"
            ref="paginationSentinel"
            aria-hidden="true"
            class="workload-table__pagination-sentinel"
            :data-testid="`${dataTestid}-PaginationSentinel`"
          >
            <YSkeleton
              class="workload-table__skeleton"
              :data-testid="`${dataTestid}-PaginationHeadPreview`"
            />
          </div>

          <YButton
            v-if="isPaginationError"
            size="small"
            title="Не удалось загрузить следующие дни"
            :data-testid="`${dataTestid}-RetryPagination`"
            @click="unmountPaginate"
          >
            Повторить
          </YButton>
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #search>
      <div class="workload-table__toolbar">
        <YSearch
          class="workload-table__search"
          data-tour-id="WorkloadTable-Search"
          show-history
          :data-testid="`${dataTestid}-Search`"
          :model-value="props.searchValue"
          :placeholder="
            type === StockOrderType.metall
              ? 'Поиск по наименованию оборудования'
              : 'Поиск по исполнителю'
          "
          @choosed="unmountSearch"
          @enter="unmountSearch"
        />
        <div aria-live="polite" class="workload-table__refresh-status">
          <YButton
            v-if="isRefreshFailed"
            size="small"
            :data-testid="`${dataTestid}-RetryRefresh`"
            @click="unmountRefresh"
          >
            Не удалось обновить. Повторить
          </YButton>
        </div>
      </div>
    </template>

    <template #body>
      <!-- Одна форма на таблицу; ячейки передают ей выбранную кнопку и день. -->
      <WorkloadWorkdayEditor
        ref="workdayEditor"
        @saved="emit('workday-updated')"
      />

      <template v-if="isLoading">
        <YTableRow v-for="i in 5" :key="i" class="workload-table__row">
          <YTableTd
            v-for="column in 4 + datesArray.length"
            :key="column"
            class="workload-table__td"
          >
            <YSkeleton class="workload-table__skeleton" />
          </YTableTd>
        </YTableRow>
      </template>

      <template v-else>
        <template
          v-for="executer in itemsPrepared"
          :key="`${type}:${executer.executer.id}`"
        >
          <YTableRow
            class="workload-table__row workload-table__row_operation"
            :data-testid="`${dataTestid}-TableRowOperation-${executer.executer.id}`"
          >
            <!-- Оборудование / Исполнитель -->
            <YTableTd
              v-permission-disabled="executerPermission"
              class="workload-table__td link"
              :class="{
                'workload-table__td_with-executer-icon':
                  type === StockOrderType.ass
              }"
              :data-testid="`${dataTestid}-TableRowOperation-${executer.executer.id}-OperationName`"
              @click="handleClickOnExecuter(executer.executer.id)"
            >
              {{ executer.executer.label }}

              <button
                v-if="type === StockOrderType.ass"
                v-permission-disabled="PROJECTS_PERMISSIONS.create"
                aria-label="Создать задачу для исполнителя"
                class="workload-table__executer-plus"
                data-tour-id="WorkloadTable-CreateTask"
                title="Создать задачу для исполнителя"
                type="button"
                :data-testid="`${dataTestid}-ExecuterPlus-${executer.executer.id}`"
                @click.stop="unmountCreateTask(executer.executer)"
              >
                <YIcon
                  aria-hidden="true"
                  name="plus-cycle"
                  :height="16"
                  :width="16"
                />
              </button>
            </YTableTd>

            <YTableTd
              class="workload-table__td workload-table__td_cells"
              colspan="3"
            >
              <div class="workload-table__wrapper">
                <div
                  class="workload-table__cell workload-table__cell_number center"
                ></div>

                <div
                  class="workload-table__cell workload-table__cell_operation link"
                ></div>

                <div
                  class="workload-table__cell workload-table__cell_debt center"
                ></div>
              </div>

              <div class="workload-table__cell-rows">
                <div
                  v-for="(operation, idx) in executer.operations"
                  :key="operation.typeOperationId"
                  class="workload-table__cells"
                >
                  <div
                    class="workload-table__cell workload-table__cell_number center"
                  >
                    {{ idx + 1 }}
                  </div>

                  <div
                    class="workload-table__cell workload-table__cell_operation link"
                    :class="{
                      'workload-table__cell_operation-automatic':
                        operationCalcTypes.get(operation.typeOperationId) ===
                        WorkStartCalcType.automatic,
                      'workload-table__cell_operation-warning':
                        operationCalcTypes.has(operation.typeOperationId) &&
                        operationCalcTypes.get(operation.typeOperationId) !==
                          WorkStartCalcType.automatic
                    }"
                    @click="handleClickOnOperation(operation.typeOperationId)"
                  >
                    {{ operation.operationName }}
                  </div>

                  <div
                    class="workload-table__cell workload-table__cell_debt center"
                    :class="{
                      'workload-table__td_green': !operation.isDebt,
                      'workload-table__td_red': operation.isDebt,
                      color_red: operation.isDebt
                    }"
                  >
                    <template v-if="operation.isDebt"> Есть </template>

                    <template v-else> Нет </template>
                  </div>
                </div>
                <div
                  v-for="(project, idx) in executer.projects || []"
                  :key="`project-${project.projectId}`"
                  class="workload-table__cells"
                  data-tour-id="WorkloadTable-Project"
                >
                  <div
                    class="workload-table__cell workload-table__cell_number center"
                  >
                    {{ executer.operations.length + idx + 1 }}
                  </div>
                  <div
                    class="workload-table__cell workload-table__cell_operation"
                  >
                    {{ project.projectName }}
                  </div>
                  <div
                    class="workload-table__cell workload-table__cell_debt center"
                    :class="{
                      'workload-table__td_green': !project.isDebt,
                      'workload-table__td_red': project.isDebt,
                      color_red: project.isDebt
                    }"
                  >
                    {{ project.isDebt ? 'Есть' : 'Нет' }}
                  </div>
                </div>
              </div>
            </YTableTd>

            <!-- Даты -->
            <YTableTd
              v-for="date in datesArray"
              :key="date"
              v-permission-disabled="executerPermission"
              class="workload-table__td workload-table__td_date center"
              :class="[
                {
                  'workload-table__td_weekend': isWorkloadWeekend(date),
                  'workload-table__td_green':
                    executer.daysMap[date]?.deltaTime > 0 ||
                    (executer.daysMap[date]?.normHours > 0 &&
                      executer.daysMap[date]?.deltaTime === 0),
                  'workload-table__td_red':
                    executer.daysMap[date]?.deltaTime < 0 ||
                    (new Date(date) < new Date() &&
                      !(getLocalDate(date) === today))
                }
              ]"
              :data-testid="`${dataTestid}-TableRowExecuter-${executer.executer.id}-Date-${date}`"
            >
              <YSkeleton
                v-if="pendingDateSet.has(date)"
                class="workload-table__skeleton"
                :data-testid="`${dataTestid}-PendingDate-${executer.executer.id}-${date}`"
              />

              <WorkloadDayCell v-else :chains="executer.daysMap[date]?.chains">
                <span
                  v-if="
                    executer.daysMap[date]?.normHours ||
                    executer.daysMap[date]?.deltaTime
                  "
                  class="workload-table__timing"
                  :title="`Время / дельта, чч:мм. Открыть задания на ${getLocalDate(date)}`"
                  @click="handleClickOnExecuter(executer.executer.id, date)"
                >
                  {{
                    getDurationFromMinutes(
                      executer.daysMap[date]?.normHours || 0
                    )
                  }}
                  /
                  <span class="workload-table__delta">
                    {{
                      getDurationFromMinutes(
                        executer.daysMap[date]?.deltaTime || 0
                      )
                    }}
                  </span>
                </span>
                <span class="workload-table__day-details">
                  <WorkloadHoursBadge
                    hours-minutes-format
                    :has-readiness-delay="
                      executer.daysMap[date]?.hasReadinessDelay
                    "
                    :minutes="executer.daysMap[date]?.startWorkloadMinutes"
                    :workday-minutes="executer.daysMap[date]?.workdayMinutes"
                    @click="
                      handleClickOnExecuter(executer.executer.id, date, true)
                    "
                  />
                  <!-- Редактор виден рядом с бейджем, включая нулевые часы. -->
                  <WorkloadWorkdayButton
                    :active-trigger="workdayEditor?.activeTrigger"
                    :entity-type="type"
                    :resource-id="executer.executer.id"
                    :work-date="date"
                    :workday-minutes="executer.daysMap[date]?.workdayMinutes"
                    @open="workdayEditor?.open($event)"
                  />
                </span>
              </WorkloadDayCell>
            </YTableTd>

            <YTableTd v-if="canPaginate" class="workload-table__td">
              <!-- Заполняем край заранее, до срабатывания observer и добавления дат. -->
              <YSkeleton
                v-if="!isPaginating && !isPaginationError"
                aria-hidden="true"
                class="workload-table__skeleton"
                :data-testid="`${dataTestid}-PaginationPreview-${executer.executer.id}`"
              />
            </YTableTd>
          </YTableRow>
        </template>
      </template>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import WorkloadDayCell from './WorkloadDayCell.vue';
import {
  IWorkloadDay,
  IWorkloadItem,
  IWorkloadResource,
  IWorkloadTableEmit,
  IWorkloadTableProps
} from '@/components/ProductionTask/Workload/interface';
import { getLocalDate } from '@/utils/date/date-to-locale';
import { getDurationFromMinutes } from '@/utils/time';
import { usePermissionsStore } from '@/stores/permissions';
import {
  EMPLOYEES_VIEW_PERMISSION,
  PROJECTS_PERMISSIONS
} from '@/utils/permissions/permission-policies';
import {
  openInNewTab,
  StockOrderType,
  WorkStartCalcType
} from '@pksep/zod-shared';
import {
  computed,
  nextTick,
  onUnmounted,
  ref,
  useTemplateRef,
  watch
} from 'vue';
import type { ComponentPublicInstance } from 'vue';
import { RouteLocationResolved, useRouter } from 'vue-router';
import WorkloadHoursBadge from '@/components/ProductionTask/Workload/WorkloadHoursBadge.vue';
import WorkloadWorkdayEditor from './WorkloadWorkdayEditor.vue';
import WorkloadWorkdayButton from './WorkloadWorkdayButton.vue';
import type { IWorkloadWorkdayEditorExpose } from './interface';
import {
  getWorkloadWeekday,
  isWorkloadWeekend
} from './extension/workload-date';

defineOptions({
  name: 'WorkloadTable'
});

const router = useRouter();
const permissionsStore = usePermissionsStore();

const props = withDefaults(defineProps<IWorkloadTableProps>(), {
  dataTestid: 'WorkloadTable',
  typeOperations: () => [],
  searchValue: '',
  pendingDates: () => [],
  isFetchError: false,
  isPaginationError: false,
  hasMoreDates: true
});
const emit = defineEmits<IWorkloadTableEmit>();

/** Связывает цвет ячейки с режимом расчёта в справочнике типов операций. */
const operationCalcTypes = computed<Map<number, WorkStartCalcType>>(
  (): Map<number, WorkStartCalcType> => {
    // Не подменяем режим типа операции персональными настройками назначений.
    const calcTypes = new Map<number, WorkStartCalcType>();

    for (const operation of props.typeOperations) {
      if (operation.id != null) {
        calcTypes.set(operation.id, operation.workStartCalcType);
      }
    }

    return calcTypes;
  }
);

const workdayEditor = ref<IWorkloadWorkdayEditorExpose | null>(null);
const table = useTemplateRef<ComponentPublicInstance>('table');
const paginationSentinel = ref<HTMLElement | null>(null);
let paginationObserver: IntersectionObserver | null = null;

/**
 * Передает запрос повторной загрузки владельцу данных таблицы загрузки.
 */
const unmountRefresh = (): void => {
  // Родитель повторяет запрос со всеми текущими фильтрами.
  emit('unmount-refresh');
};

/** Применяет поиск по Enter, выбору из истории или очистке поля. */
const unmountSearch = (value: string): void => {
  // Сохраняем запрос в родителе для текущего и следующего режима загрузки.
  emit('unmount-search', value.trim());
};

/** Открывает форму задачи, не вызывая переход по ячейке исполнителя. */
const unmountCreateTask = (executer: IWorkloadResource): void => {
  // Программный вызов соблюдает те же права, что и кнопка.
  if (!permissionsStore.canRequirement(PROJECTS_PERMISSIONS.create)) return;

  emit('unmount-create-task', executer);
};

const executerLabel = computed(() => {
  if (props.type === StockOrderType.ass) return 'Исполнитель';
  return 'Оборудование';
});

/** Право просмотра сотрудника применяется только к строкам исполнителей. */
const executerPermission = computed(() =>
  props.type === StockOrderType.ass ? EMPLOYEES_VIEW_PERMISSION : undefined
);

/** Показывает даты запроса даже для дней без операций и во время загрузки. */
const datesArray = computed<string[]>((): string[] => {
  // При первом запросе заголовки соответствуют тем же дням, что и скелетоны.
  if (props.isLoading && props.pendingDates.length) return props.pendingDates;

  const dates =
    props.dates ??
    props.items.flatMap(item => item.days.map(day => day.workDate));

  return [...new Set([...dates, ...props.pendingDates])].sort();
});

const pendingDateSet = computed<Set<string>>(() => new Set(props.pendingDates));
const today = computed(() => getLocalDate(new Date()));

/** Фильтрует группы по названию, сохраняя полный набор дат в заголовке. */
const itemsPrepared = computed<IWorkloadItem[]>((): IWorkloadItem[] => {
  const query = props.searchValue.trim().toLocaleLowerCase('ru');

  // label содержит название оборудования либо имя исполнителя выбранного типа.
  const filteredItems = props.items.filter(item =>
    item.executer.label.toLocaleLowerCase('ru').includes(query)
  );

  return filteredItems.map(executer => {
    const daysMap: Record<string, IWorkloadDay> = {};
    for (const day of executer.days) {
      daysMap[day.workDate] = day;
    }

    return {
      ...executer,
      daysMap
    };
  });
});

/** Не запускает календарную пагинацию для пустой или перезагружаемой таблицы. */
const canPaginate = computed<boolean>(
  () =>
    props.hasMoreDates &&
    !props.isLoading &&
    !props.isFetchError &&
    itemsPrepared.value.length > 0
);

/** Запрашивает следующую партию либо повторяет её после ошибки. */
const unmountPaginate = (): void => {
  // Повторные уведомления observer во время запроса игнорируются.
  if (
    !canPaginate.value ||
    props.isPaginating ||
    props.isRefreshing ||
    props.isRefreshFailed
  )
    return;

  emit('unmount-paginate');
};

/** Следит за правым краем внутри собственного прокручиваемого контейнера YTable. */
const observePagination = (element: HTMLElement | null): void => {
  // После добавления дат и при смене фильтров отслеживаем актуальный элемент.
  paginationObserver?.disconnect();
  paginationObserver = null;

  if (!element) return;

  paginationObserver = new IntersectionObserver(
    entries => {
      // Уже отсоединённый элемент не должен повторять неудавшийся запрос.
      if (
        entries.some(
          entry =>
            entry.target === paginationSentinel.value && entry.isIntersecting
        )
      )
        unmountPaginate();
    },
    {
      root: element.closest('.scroll-wrapper__slot'),
      rootMargin: '0px 100px 0px 0px'
    }
  );
  paginationObserver.observe(element);
};

watch(
  [paginationSentinel, () => props.isRefreshing, () => props.isRefreshFailed],
  ([sentinel, refreshing, failed]): void =>
    observePagination(refreshing || failed ? null : sentinel),
  { flush: 'post' }
);

watch(
  () => props.dates,
  async (): Promise<void> => {
    const header = (table.value?.$el as HTMLElement | undefined)?.querySelector(
      'thead'
    );
    const viewport = header?.closest<HTMLElement>('.scroll-wrapper__slot');
    if (!viewport?.scrollLeft) return;

    // Учитываем закреплённые колонки, скрывающие начало горизонтальной шкалы.
    const start =
      header.querySelector('.workload-table__th_debt')?.getBoundingClientRect()
        .right ?? viewport.getBoundingClientRect().left;
    const anchor = [...header.querySelectorAll('[data-workload-date]')].find(
      day => day.getBoundingClientRect().right > start
    );
    if (!anchor) return;

    const left = anchor.getBoundingClientRect().left;
    await nextTick();

    // Совпавший день остаётся на прежнем месте даже при изменении ширины ячеек.
    if (viewport.isConnected && header.contains(anchor))
      viewport.scrollLeft += anchor.getBoundingClientRect().left - left;
  }
);

onUnmounted(() => {
  // Наблюдатель не должен отправлять запросы после закрытия блока.
  paginationObserver?.disconnect();
});

/** Открывает все ПЗ операции независимо от режима таблицы загрузки. */
const handleClickOnOperation = (id: number): void => {
  // Режим ресурса не ограничивает тип производства на странице операции.
  const route = router.resolve({
    name: 'production-task-by-toperation',
    query: { tOperationId: id }
  });

  openInNewTab(route.fullPath);
};

/**
 * Открывает задания выбранного сотрудника или оборудования с фильтром выбранного дня.
 * @param id Идентификатор исполнителя либо оборудования.
 * @param date Календарный день загрузки в формате YYYY-MM-DD.
 * @param isStartWorkload Применить фильтры разделов начала работ для бейджа.
 */
const handleClickOnExecuter = (
  id: number,
  date?: string,
  isStartWorkload = false
): void => {
  // Переход к сотруднику запрещён без права просмотра его данных.
  if (
    props.type === StockOrderType.ass &&
    !permissionsStore.canRequirement(EMPLOYEES_VIEW_PERMISSION)
  )
    return;

  // Локальная полночь сохраняет выбранный день; API расширяет конец диапазона.
  const selectedDay = date ? `${date}T00:00:00` : undefined;

  // Бейдж фильтрует только начало работ, обычные часы — срок готовности.
  const query = date
    ? isStartWorkload
      ? {
          automaticStartDate: selectedDay,
          automaticEndDate: selectedDay,
          operationsStartDate: selectedDay,
          operationsEndDate: selectedDay,
          // Сборочные единицы и изделия доступны только для оборудования.
          ...(props.type === StockOrderType.metall
            ? {
                cbedStartDate: selectedDay,
                cbedEndDate: selectedDay
              }
            : {})
        }
      : { readyStartDate: selectedDay, readyEndDate: selectedDay }
    : undefined;

  let route: RouteLocationResolved;

  if (props.type === StockOrderType.metall) {
    route = router.resolve({
      name: 'task-by-equipment',
      params: {
        taskId: 'null',
        equipmentId: id
      },
      query
    });
  } else {
    route = router.resolve({
      name: 'task-by-user',
      params: {
        taskId: 'null',
        userId: id
      },
      query
    });
  }

  openInNewTab(route.fullPath);
};
</script>

<style scoped>
.workload-table {
  isolation: isolate;
}

/* Шапка остаётся над закреплёнными ячейками при прокрутке. */
.workload-table :deep(thead) {
  z-index: 2;
}

/* Плашки дат прокручиваются под закреплёнными столбцами. */
.workload-table__th_operation,
.workload-table__th_number,
.workload-table__th_executer,
.workload-table__th_debt {
  z-index: 1;
}

.workload-table :deep(table) {
  table-layout: auto;
}

.workload-table__toolbar {
  position: sticky;
  left: 2px;
  display: flex;
  align-items: center;
  gap: 8px;
  max-width: 840px;
}

.workload-table__search {
  position: relative !important;
  flex: 1;
  min-width: 0;
  max-width: 580px;
}

.workload-table__refresh-status {
  flex-shrink: 0;
  white-space: nowrap;
}

.workload-table__td_date {
  /* Дочерняя сетка занимает фактическую высоту строки нативной таблицы. */
  height: 1px;
  cursor: pointer;
  white-space: nowrap;
}

.workload-table__day-details {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
}

th.workload-table__th {
  height: 66px;
}

.workload-table__th_operation {
  position: sticky;
  left: 0;
  width: 230px;
  min-width: 230px;
}

.workload-table__th_number {
  position: sticky;
  left: 230px;
  width: 50px;
  min-width: 50px;
}

.workload-table__th_executer {
  position: sticky;
  left: 281px;
  width: 240px;
  min-width: 240px;
}

.workload-table__th_debt,
.workload-table__th_date,
.workload-table__th_pagination {
  width: 125px;
  min-width: 125px;
}

.workload-table__pagination-sentinel {
  display: grid;
  align-items: center;
  width: 100%;
  height: 40px;
}

.workload-table__th_debt {
  position: sticky;
  left: 527px;
  border-right: 0.5px solid var(--border-table);
}

.workload-table__th_first-date {
  border-left: 0.5px solid transparent;
}

.workload-table__th_past {
  background-color: var(--table-surface-ban);
}

/* Выходные выделяются и в прошлых датах; статусы загрузки остаются в ячейках. */
.workload-table__th_weekend {
  color: var(--action-primary-bg);
}

.workload-table__td_weekend {
  background-color: var(--table-surface-accent);
}

.workload-table__row_operation .workload-table__td:first-child {
  position: sticky;
  left: 0;
  z-index: 1;
  background-color: var(--table-surface);
}

.workload-table__row:hover
  :is(.workload-table__td:first-child, .workload-table__td:nth-child(2)) {
  background-color: var(--table-surface-hover);
}

.workload-table__row_operation:first-child .workload-table__td {
  border-top: none;
}

.workload-table__td {
  transition: all 0.2s ease;
}

.workload-table__td_with-executer-icon {
  padding-right: 26px;
}

/* Закреплённая ячейка служит опорой для иконки в её правом верхнем углу. */
.workload-table__td .workload-table__executer-plus {
  position: absolute;
  top: 2px;
  right: 2px;
}

/* Оформление кнопки соответствует разделению операции в таблице ПЗ. */
.workload-table__executer-plus {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  padding: 4px;
  border: 0;
  border-radius: 4px;
  color: var(--text-brand);
  background: transparent;
  cursor: pointer;
}

.workload-table__executer-plus:hover:not(:disabled),
.workload-table__executer-plus:focus-visible {
  background: var(--surface-overlay);
}

.workload-table__executer-plus:focus-visible {
  outline: 2px solid var(--text-brand);
  outline-offset: 1px;
}

.workload-table__td_green {
  background-color: var(--table-surface-green);
}
.workload-table__td_red {
  background-color: var(--table-surface-banActive);
}

td.workload-table__td_cells {
  position: sticky;
  left: 230px;
  z-index: 1;
  background-color: var(--table-surface);
  padding: 0;
  border: none;
  border-top: none;
  /* Позволяет дочернему блоку занять фактическую высоту строки таблицы. */
  height: 1px;
}

/* Распределяем всю высоту между операциями и проектами без зазоров. */
.workload-table__cell-rows {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.workload-table__cells {
  display: flex;
  flex: 1 0 auto;
  min-height: 42px;
}

.workload-table__wrapper {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  height: 100%;
  width: 100%;
  display: flex;
}

.workload-table__cell {
  padding: 11.5px 8px;
  display: flex;
  align-items: center;
  z-index: 1;
  background-color: var(--table-surface);
  border-left: 0.5px solid var(--border-table);
  border-top: 0.5px solid var(--border-table);

  transition: all 0.2s ease;
}

.workload-table__row:hover .workload-table__wrapper .workload-table__cell {
  background-color: var(--table-surface-hover);
}

.workload-table__cells > .workload-table__cell {
  border-left: none;
  background-color: transparent;
}

.workload-table__cells:first-child > .workload-table__cell {
  border-top: none;
}

.workload-table__row_operation:first-child
  .workload-table__cells:first-child
  > .workload-table__cell {
  border-top: 0.5px solid transparent;
}

/* Разделяем задолженность соседних ресурсов, включая одинаковые статусы. */
.workload-table__row_operation
  + .workload-table__row_operation
  .workload-table__cells:first-child
  > .workload-table__cell_debt {
  border-top: 0.5px solid var(--border-table);
}

/* Цвет каждой операции перекрывает прозрачный фон вложенных ячеек. */
.workload-table__cells > .workload-table__cell.workload-table__td_green {
  background-color: var(--table-surface-green);
}

.workload-table__cells > .workload-table__cell.workload-table__td_red {
  background-color: var(--table-surface-banActive);
}

/* Обводка внутри ячейки сохраняет её фон и размеры. */
.workload-table__cells > .workload-table__cell_operation-automatic {
  outline: 2px solid var(--calendar-purple-stroke);
  outline-offset: -2px;
}

.workload-table__cells > .workload-table__cell_operation-warning {
  outline: 2px solid var(--status-warning);
  outline-offset: -2px;
}

.workload-table__cell_number {
  justify-content: center;
  flex: 0.135 0 50px;
}

.workload-table__cell_operation {
  flex: 0.605 0 250px;
}

.workload-table__cell_debt {
  justify-content: center;
  flex: 0.26 0 100px;
  border-right: 0.5px solid var(--border-table);
}

.workload-table__cells .workload-table__cell_debt {
  border-left: 0.5px solid var(--border-table);
}

.workload-table__skeleton {
  min-height: 1lh;
}

.workload-table__timing {
  text-decoration: underline;
}
</style>
