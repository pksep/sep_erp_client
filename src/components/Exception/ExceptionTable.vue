<template>
  <YTable
    class="exception-table"
    :data-testid="`${props.dataTestid}`"
    @unmount-scroll="unmountScroll"
  >
    <template #head>
      <YHeadTableRow
        class="exception-table__head-row"
        :data-testid="`${props.dataTestid}-HeadRow`"
      >
        <YTableTh
          class="exception-table__th"
          :data-testid="`${props.dataTestid}-HeadRow-ThNumber`"
        >
          №
        </YTableTh>

        <YTableTh
          class="exception-table__th"
          :data-testid="`${props.dataTestid}-HeadRow-ThType`"
        >
          Поле
        </YTableTh>

        <YTableTh
          class="exception-table__th"
          :data-testid="`${props.dataTestid}-HeadRow-ThException`"
        >
          Исключение
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #body>
      <template v-if="props.isLoading">
        <YTableRow
          v-for="i in 20"
          :key="i"
          class="exception-table__td"
          :data-testid="`${props.dataTestid}-TableRow`"
        >
          <!-- № -->
          <YSkeleton
            class="exception-table__skeleton"
            :data-testid="`${props.dataTestid}-TableRow-SkeletonNumber`"
          />

          <!-- Поле -->
          <YSkeleton
            class="exception-table__skeleton"
            :data-testid="`${props.dataTestid}-TableRow-SkeletonType`"
          />

          <!-- Исключение -->
          <YSkeleton
            class="exception-table__skeleton"
            :data-testid="`${props.dataTestid}-TableRow-SkeletonException`"
          />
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
            class="exception-table__td"
            :data-testid="`${props.dataTestid}-TableRow${idx}-TdNumber`"
          >
            {{ idx + 1 }}
          </YTableTd>
          <!-- Поле -->

          <YTableTd
            class="exception-table__td"
            :data-testid="`${props.dataTestid}-TableRow${idx}-TdType`"
          >
            Обозначение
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

        <YSkeleton
          class="exception-table__skeleton"
          :data-testid="`${props.dataTestid}-TableRow-SkeletonNumber`"
        />
        <!-- Поле -->

        <YSkeleton
          class="exception-table__skeleton"
          :data-testid="`${props.dataTestid}-TableRow-SkeletonType`"
        />
        <!-- Исключение -->

        <YSkeleton
          class="exception-table__skeleton"
          :data-testid="`${props.dataTestid}-TableRow-SkeletonException`"
        />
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
import { reactive, watch } from 'vue';

defineOptions({
  name: 'ExceptionTable'
});

const props = withDefaults(defineProps<IExceptionTableProps>(), {
  dataTestid: 'ExcetionTable'
});

const emit = defineEmits<IExceptionTableEmit>();

const state = reactive<{
  selectedId: number | null;
}>({
  selectedId: null
});

watch(
  () => state.selectedId,
  () => {
    emit('unmount-select', state.selectedId);
  }
);

/**
 * Обрабатывает клик по строке
 *
 * Устанавливает выбранный элемент
 */
const handleClickRow = (item: IExceptionItem): void => {
  if (state.selectedId === item.id) {
    state.selectedId = null;

    return;
  }

  state.selectedId = item.id;
};

const unmountScroll = (event: Event): void => {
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

.exception-table__td {
}

.exception-table__skeleton {
  min-height: 1lh;
}

.exception-table__row_selected {
  background-color: var(--primary-hover-light-color);
}
</style>
