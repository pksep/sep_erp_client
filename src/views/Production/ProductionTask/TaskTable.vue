<template>
  <YTable
    class="task-table"
    data-testid="TaskTable-Table"
    @unmount-paginate="unmountPaginate"
    @unmount-scroll="$emit('unmount-scroll', $event)"
  >
    <template #colspan>
      <col v-if="props.inModal" style="width: 50px" />
      <col v-if="props.inModal" style="width: 60px" />
      <col :style="{ width: props.inModal ? '75px' : '70px' }" />
      <col :style="{ width: props.inModal ? '90px' : '100px' }" />
      <col :style="{ width: props.inModal ? '70px' : '80px' }" />
      <col :style="{ width: props.inModal ? '100px' : '182px' }" />
      <col :style="{ width: props.inModal ? '250px' : '150px' }" />
      <col
        v-if="props.showStatus"
        :style="{ width: props.inModal ? '120px' : '154px' }"
      />
    </template>
    <template #head>
      <YHeadTableRow data-testid="TaskTable-Tr">
        <YTableTh v-if="props.inModal" data-testid="TaskTable-Th-Checkbox" />

        <YTableTh v-if="props.inModal" data-testid="TaskTable-Th-Number"
          >№</YTableTh
        >

        <YTableTh
          data-testid="TaskTable-Th-NumberPZ"
          data-tour-id="ProductionTaskTable-thPZNumber"
          :style="{ 'padding-inline': props.inModal ? '10px' : 0 }"
          >Номер ПЗ</YTableTh
        >

        <YTableTh
          data-testid="TaskTable-Th-DateCreate"
          data-tour-id="ProductionTaskTable-thDateCreate"
          >Дата создания</YTableTh
        >

        <YTableTh
          data-testid="TaskTable-Th-TypePZ"
          data-tour-id="ProductionTaskTable-thType"
          style="padding-inline: 10px"
          >ПЗ на Сборку /МО</YTableTh
        >

        <YTableTh
          data-testid="TaskTable-Th-DateDone"
          data-tour-id="ProductionTaskTable-thDueDate"
          :style="{ 'padding-inline': props.inModal ? 0 : '40px' }"
          >Дата выполнения</YTableTh
        >

        <YTableTh
          data-testid="TaskTable-Th-Description"
          data-tour-id="ProductionTaskTable-thDescription"
          >Описание</YTableTh
        >

        <YTableTh
          v-if="props.showStatus"
          data-testid="TaskTable-Th-Status"
          data-tour-id="ProductionTaskTable-thStatus"
        >
          Статус
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template v-if="isSearch" #search>
      <YSearch
        v-model="state.searchValue"
        class="task-table__search"
        data-tour-id="ProductionTaskTable-Search"
        placeholder="Поиск по обозначению, наименованию и номеру ПЗ"
        show-history
        @choosed="handleSearch"
        @enter="handleSearch"
      />
    </template>

    <template #body>
      <template v-if="props.isLoading">
        <YTableRow
          v-for="row in SKELETON_ROWS_COUNT"
          :key="row"
          data-testid="TaskTable-Tbody-SkeletonRow"
        >
          <YTableTd
            v-for="column in skeletonColumnsCount"
            :key="column"
            class="center"
            :data-testid="`TaskTable-Tbody-SkeletonRow${row}-Cell${column}`"
          >
            <YSkeleton class="task-table__skeleton" />
          </YTableTd>
        </YTableRow>
      </template>

      <template v-else>
        <YTableRow
          v-for="(item, inx) of props.productionTasks"
          :key="inx"
          data-testid="TaskTable-Tbody-Tr"
          :class="{
            'td-row': true,
            'td-row-all': item.id === state.selectItem?.id,
            tooltip: true
          }"
          @click="click(item)"
          @dblclick="dbClick(item)"
        >
          <YTableTd
            v-if="props.inModal"
            class="center"
            data-testid="TaskTable-Td-Number"
            @click.stop
          >
            <YCheckbox
              size="small"
              :model-value="state.selectItem?.id === item.id"
              @update:model-value="() => click(item)"
            />
          </YTableTd>
          <YTableTd
            v-if="props.inModal"
            class="center"
            data-testid="TaskTable-Td-Number"
          >
            {{ inx + 1 }}
          </YTableTd>
          <YTableTd class="center" data-testid="TaskTable-Td-NumberPZ">
            {{ item.id }}
          </YTableTd>
          <YTableTd
            class="center"
            data-testid="TaskTable-Td-DateCreate"
            style="padding-inline: 0"
          >
            {{ new Date(item.createdAt).toLocaleDateString('ru-RU') }}
          </YTableTd>

          <YTableTd data-testid="TaskTable-Td-TaskType">
            <div class="center_block">
              <YBadges
                type="contrast-blue"
                disabled
                readonly
                :text="
                  item.working_type === StockOrderType.metall ? 'МО' : 'СБ'
                "
              />
            </div>
          </YTableTd>

          <YTableTd
            class="center"
            data-testid="TaskTable-Td-DueDate"
            @dblclick.stop
          >
            <span v-if="!props.showStatus || props.inModal">
              {{ new Date(item.due_data).toLocaleDateString('ru-RU') }}
            </span>
            <DueCalendar
              v-else
              data-testid="TaskTable-Td-DueCalendar"
              :date="item.due_data"
              :production-task-id="item.id"
            />
          </YTableTd>

          <YTableTd data-testid="TaskTable-Td-Description">{{
            item.description
          }}</YTableTd>

          <YTableTd
            v-if="props.showStatus"
            class="center"
            data-testid="TaskTable-Td-Status"
            @click.stop
            @dblclick.stop
          >
            <div v-if="props.inModal || item.ban" class="task-table__wrapper">
              <YBadges
                disabled
                :text="item.ban ? 'В архиве' : 'Действущий'"
                :type="item.ban ? 'pink' : 'green'"
              />
            </div>
            <div v-else class="task-table__wrapper">
              <SelectStatus
                v-model="item.ban"
                data-testid="TaskTable-Td-StatusSelect"
                @change="() => changeBan(item)"
              />
            </div>
          </YTableTd>
        </YTableRow>
      </template>

      <YTableRow
        v-if="props.isPaginating && !props.isLoading"
        data-testid="TaskTable-Tbody-PaginationSkeletonRow"
      >
        <YTableTd
          v-for="column in skeletonColumnsCount"
          :key="column"
          class="center"
          :data-testid="`TaskTable-Tbody-PaginationSkeletonCell${column}`"
        >
          <YSkeleton class="task-table__skeleton" />
        </YTableTd>
      </YTableRow>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import { StatusProductionTaskEnum, StockOrderType } from '@pksep/zod-shared';
import { computed, reactive } from 'vue';
import DueCalendar from '@/views/Production/ProductionTask/DueCalendar.vue';
import SelectStatus from '@/views/Production/ProductionTask/SelectStatus.vue';
import { ITaskTableEmit } from '@/components/ProductionTask/interface';
import { ITableLoadProps, ITableProps } from '@/UI/interfaces/interfaces';
import { showMessage } from '@/utils';

const SKELETON_ROWS_COUNT = 25;

interface ITaskTableProps extends ITableProps, ITableLoadProps {
  showStatus: boolean;
  status?: StatusProductionTaskEnum;
  style?: string;
  responsibleUserIds?: number | number[];
  productionOperationType?: StockOrderType;
  productionTaskCount?: number;
  productionTasks?: any[];
  inModal?: boolean;
  isSearch?: boolean;
}

const props = withDefaults(defineProps<ITaskTableProps>(), {
  showStatus: true,
  status: StatusProductionTaskEnum.active,
  inModal: false,
  isSearch: false,
  productionTaskCount: 0,
  productionTasks: () => [],
  isLoading: false,
  isPaginating: false
});
const emits = defineEmits<ITaskTableEmit>();

const state = reactive({
  selectItem: null,
  currentPage: 0,
  searchValue: props.searchValue || ''
});

/**
 * Возвращает количество skeleton-ячеек по текущему набору видимых колонок
 */
const skeletonColumnsCount = computed((): number => {
  // Базовые колонки строки: номер ПЗ, дата создания, тип, дата выполнения, описание.
  let columnsCount = 5;

  // В модальном режиме добавляются checkbox и порядковый номер.
  if (props.inModal) columnsCount += 2;

  // Колонка статуса отображается только при включенном showStatus.
  if (props.showStatus) columnsCount += 1;

  return columnsCount;
});

/**
 * Пробрасывает состояние доступности пагинации в родительский компонент
 * @param isCanPaginate - флаг возможности загрузить следующую страницу
 */
const unmountPaginate = (isCanPaginate: boolean): void =>
  emits('unmount-paginate', isCanPaginate);

/**
 * Запрашивает перевод производственного задания в архив
 * @param item - производственное задание из строки таблицы
 */
const changeBan = (item: any): void => {
  if (item.ban) return;

  const id = item.id;
  emits('change-ban', { id });
};

/**
 * Обрабатывает двойной клик по строке таблицы
 * @param item - производственное задание из строки таблицы
 */
const dbClick = (item: any): void => {
  if (item?.ban)
    return showMessage('', 'Невозможно получить информацию по архивному ПЗ');

  emits('unmount-dbclick', item);
};

/**
 * Выбирает или сбрасывает выбранную строку таблицы
 * @param item - производственное задание или null для сброса выбора
 */
const click = (item: any | null): void => {
  if (item?.ban)
    return showMessage('', 'Невозможно получить информацию по архивному ПЗ');

  if (item === null) {
    state.selectItem = null;
  } else {
    state.selectItem = state.selectItem?.id === item.id ? null : item;
  }
  emits('unmount-click', state.selectItem);
};

/**
 * Передает новое значение поиска в родительский компонент
 * @param value - строка поиска
 */
const handleSearch = (value: string): void => {
  click(null);
  emits('unmount-search', value);
};
</script>

<style scoped>
.task-table {
  height: calc(100vh - 385px);
}

.table-th {
  line-height: 18px !important;
  height: 66px;
}

.table-td {
  word-wrap: break-word;
  padding-block: 2px !important;
  height: 40px;
}

.select {
  width: auto;
  height: auto;
  margin: 0px;
  padding: 2px;
  font-size: 16px;
}

:deep(.date-picker-yui-kit__wrapper .small) {
  padding: 0;
  min-height: 24px;
  display: none;
}

.task-table__wrapper {
  display: flex;
  justify-content: center;
}

.task-table__skeleton {
  height: 20px;
  width: 100%;
}
</style>
