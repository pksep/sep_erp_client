<template>
  <YTable
    class="exception-table"
    :data-testid="`${props.dataTestid}`"
    :data-tour-id="`${props.dataTourPrefix}-Table`"
    :is-error="props.isErrorFetch"
    @error-handler="unmountRefreshTable"
    @unmount-scroll="unmountScroll"
  >
    <template #head>
      <YHeadTableRow
        class="exception-table__head-row"
        :data-testid="`${props.dataTestid}-HeadRow`"
      >
        <YTableTh
          class="exception-table__th exception-table__th_number"
          :data-testid="`${props.dataTestid}-HeadRow-ThNumber`"
          :data-tour-id="`${props.dataTourPrefix}-NumberColumn`"
        >
          №
        </YTableTh>

        <YTableTh
          class="exception-table__th exception-table__th_type"
          :data-testid="`${props.dataTestid}-HeadRow-ThType`"
          :data-tour-id="`${props.dataTourPrefix}-FieldColumn`"
        >
          Поле
        </YTableTh>

        <YTableTh
          class="exception-table__th exception-table__th_exception"
          :data-testid="`${props.dataTestid}-HeadRow-ThException`"
          :data-tour-id="`${props.dataTourPrefix}-ExceptionColumn`"
        >
          Исключение
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #body>
      <template v-if="props.isLoading">
        <YTableRow
          v-for="i in 24"
          :key="i"
          class="exception-table__td center"
          :data-testid="`${props.dataTestid}-TableRow`"
        >
          <YTableTd>
            <!-- № -->
            <YSkeleton
              class="exception-table__skeleton"
              :data-testid="`${props.dataTestid}-TableRow-SkeletonNumber`"
            />
          </YTableTd>

          <!-- Поле -->
          <YTableTd>
            <YSkeleton
              class="exception-table__skeleton"
              :data-testid="`${props.dataTestid}-TableRow-SkeletonType`"
            />
          </YTableTd>

          <!-- Исключение -->
          <YTableTd>
            <YSkeleton
              class="exception-table__skeleton"
              :data-testid="`${props.dataTestid}-TableRow-SkeletonException`"
            />
          </YTableTd>
        </YTableRow>
      </template>

      <template v-else>
        <YTableRow
          v-for="(item, idx) in props.items"
          :key="item.id"
          class="exception-table__row"
          :class="{
            'exception-table__row_selected': item.id === state.selectedId
          }"
          :data-testid="`${props.dataTestid}-TableRow${idx}`"
          @click="handleClickRow(item)"
        >
          <!-- № -->

          <YTableTd
            class="exception-table__td center"
            :data-testid="`${props.dataTestid}-TableRow${idx}-TdNumber`"
          >
            {{ idx + 1 }}
          </YTableTd>
          <!-- Поле -->

          <YTableTd
            class="exception-table__td"
            :data-testid="`${props.dataTestid}-TableRow${idx}-TdType`"
          >
            {{ getExceptionTypeLabel(item.exceptiontype) }}
          </YTableTd>
          <!-- Исключение -->

          <YTableTd
            class="exception-table__td"
            :data-testid="`${props.dataTestid}-TableRow${idx}-TdException`"
          >
            {{ item.value }}
          </YTableTd>
        </YTableRow>
      </template>

      <YTableRow
        v-if="props.isPaginating"
        class="exception-table__td"
        :data-testid="`${props.dataTestid}-TableRow`"
      >
        <!-- № -->

        <YTableTd>
          <YSkeleton
            class="exception-table__skeleton"
            :data-testid="`${props.dataTestid}-TableRow-SkeletonNumber`"
          />
        </YTableTd>
        <!-- Поле -->

        <YTableTd>
          <YSkeleton
            class="exception-table__skeleton"
            :data-testid="`${props.dataTestid}-TableRow-SkeletonType`"
          />
        </YTableTd>
        <!-- Исключение -->

        <YTableTd>
          <YSkeleton
            class="exception-table__skeleton"
            :data-testid="`${props.dataTestid}-TableRow-SkeletonException`"
          />
        </YTableTd>
      </YTableRow>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import {
  IExceptionItem,
  IExceptionTableEmit,
  IExceptionTableProps
} from '@/components/Exception/interface';
import { EnumExclusionType } from '@pksep/zod-shared';
import { reactive, watch } from 'vue';

defineOptions({
  name: 'ExceptionTable'
});

const props = withDefaults(defineProps<IExceptionTableProps>(), {
  dataTestid: 'ExcetionTable',
  dataTourPrefix: 'ExceptionTable',
  isErrorFetch: false
});

const emit = defineEmits<IExceptionTableEmit>();

/**
 * Запрашивает повторную загрузку исключений у родительского блока.
 */
const unmountRefreshTable = (): void => {
  // Родитель повторяет запрос для текущего типа сущности и страницы.
  emit('unmount-refresh');
};

const state = reactive<{
  selectedId: number | null;
}>({
  selectedId: null
});

watch(
  () => state.selectedId,
  () => {
    // Передаем выбранный id родителю при изменении выбора в таблице.
    emit('unmount-select', state.selectedId);
  }
);

/**
 * Возвращает название поля исключения для отображения в таблице.
 * @param {EnumExclusionType} exceptionType тип исключения
 * @returns {string} название поля исключения
 */
const getExceptionTypeLabel = (exceptionType: EnumExclusionType): string => {
  // Возвращаем название поля для артикула.
  if (exceptionType === EnumExclusionType.article) return 'Артикул';

  // Возвращаем название поля для обозначения по умолчанию.
  return 'Обозначение';
};

/**
 * Обрабатывает клик по строке
 *
 * Устанавливает выбранный элемент
 * @param {IExceptionItem} item элемент таблицы исключений
 * @returns {void}
 */
const handleClickRow = (item: IExceptionItem): void => {
  // Снимаем выбор, если пользователь повторно нажал на выбранную строку.
  if (state.selectedId === item.id) {
    state.selectedId = null;

    return;
  }

  // Записываем id новой выбранной строки.
  state.selectedId = item.id;
};

/**
 * Передает событие scroll родительскому компоненту.
 * @param {Event} event событие scroll таблицы
 * @returns {void}
 */
const unmountScroll = (event: Event): void => {
  // Пробрасываем событие scroll для пагинации.
  emit('unmount-scroll', event);
};
</script>

<style scoped>
.exception-table {
}

.exception-table__head-row {
}

th.exception-table__th {
  height: 40px;
}

.exception-table__th_number {
  width: 40px;
}

.exception-table__th_type {
  width: 180px;
}

.exception-table__th_exception {
  width: 250px;
}

.exception-table__td {
}

.exception-table__skeleton {
  min-height: 1lh;
}

.exception-table__row_selected {
  background-color: var(--primary-hover-light-color);
}

.exception-table td {
  height: 40px;
}

@media (max-width: 1800px) {
  .exception-table__th_type {
    width: 160px;
  }

  .exception-table__th_exception {
    width: 200px;
  }
}
</style>
