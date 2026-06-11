<template>
  <YTableTh class="table-th-sort" :data-testid>
    <div class="table-th-sort__container">
      <div class="table-th-sort__content">
        <slot></slot>
      </div>

      <template v-if="sortDesc === false">
        <YTooltip
          class="table-th-sort__tooltip"
          hint="Сортировка по возрастанию"
          position="top-center"
        >
          <YIcon
            class="table-th-sort__icon"
            height="16"
            name="asc"
            width="16"
            @click="handleClickSort"
          />
        </YTooltip>
      </template>

      <template v-else-if="sortDesc === true">
        <YTooltip
          class="table-th-sort__tooltip"
          hint="Сортировка по убыванию"
          position="top-center"
        >
          <YIcon
            class="table-th-sort__icon"
            height="16"
            name="desc"
            width="16"
            @click="handleClickSort"
          />
        </YTooltip>
      </template>

      <template v-else-if="sortDesc === undefined">
        <YTooltip
          class="table-th-sort__tooltip"
          hint="Сортировка по умолчанию"
          position="top-center"
        >
          <YIcon
            class="table-th-sort__icon"
            height="16"
            name="reset"
            width="16"
            @click="handleClickSort"
          />
        </YTooltip>
      </template>
    </div>
  </YTableTh>
</template>

<script setup lang="ts">
import { ITableThSortEmits } from '@/UI/Table/interface';
import { IDataTestidProp } from '@/utils/types/types';

defineOptions({
  name: 'TableThSort'
});

defineProps<IDataTestidProp>();

const emits = defineEmits<ITableThSortEmits>();

const sortDesc = defineModel<boolean | undefined>({
  default: undefined
});

const handleClickSort = (): void => {
  if (sortDesc.value === undefined) {
    sortDesc.value = true;
  } else if (sortDesc.value === true) {
    sortDesc.value = false;
  } else if (sortDesc.value === false) {
    sortDesc.value = undefined;
  }

  emits('unmount-change', sortDesc.value);
};
</script>

<style scoped>
table th.table-th-sort {
  position: relative;
  --th-horizontal-padding: 18px;
}
.table-th-sort__container {
  width: 100%;
  display: flex;
}

.table-th-sort__content {
  width: 100%;
  text-align: center;
  flex-grow: 1;
  overflow: hidden;
  hyphens: auto;
}

.table-th-sort .table-th-sort__tooltip {
  position: absolute;
  bottom: 1px;
  right: 1px;
}

.table-th-sort__icon {
  color: var(--primary-color);

  cursor: pointer;
}
</style>
