<template>
  <div class="select-table-print">
    <div class="select-table-print__content">
      <div class="select-table-print__title">
        <slot name="title">Выбор столбцов</slot>
      </div>

      <div class="select-table-print__warning">
        <span class="select-table-print__attention">*</span>
        <slot name="warning">Укажите какие столбцы будут видны при печати</slot>
      </div>

      <YTable class="select-table-print__table">
        <template #head>
          <YHeadTableRow class="select-table-print__head-row">
            <YTableTh
              class="select-table-print__th select-table-print__th_total"
            >
              <div class="select-table-print__wrapper">
                <YCheckbox
                  v-model="state.isTotalSelect"
                  class="select-table-print__checkbox"
                  size="small"
                  @change="handleTotalSelect"
                />
              </div>
            </YTableTh>

            <YTableTh
              class="select-table-print__th select-table-print__th_name"
            >
              Наименование столбцов
            </YTableTh>
          </YHeadTableRow>
        </template>

        <template #search>
          <YSearch class="select-table-print__search" />
        </template>

        <template #body>
          <YTableRow
            v-for="(item, idx) in items"
            :key="idx"
            class="select-table-print__row"
            @click="handleSelect(item, !item.isSelect)"
          >
            <YTableTd class="select-table-print__td">
              <div class="select-table-print__wrapper">
                <YCheckbox
                  v-model="item.isSelect"
                  class="select-table-print__checkbox"
                  size="small"
                  @change="isSelected => handleSelect(item, isSelected)"
                  @click.stop
                />
              </div>
            </YTableTd>

            <YTableTd class="select-table-print__td">
              {{ item.label }}
            </YTableTd>
          </YTableRow>
        </template>
      </YTable>
    </div>

    <div class="select-table-print__bottom">
      <YButton
        class="select-table-print__button"
        type="outline"
        @click="handleCancel"
      >
        Отменить
      </YButton>

      <YButton
        class="select-table-print__button"
        :disabled="!isCanPrint"
        @click="handlePrint"
      >
        <template #left-icon>
          <YIcon
            class="select-table-print__icon"
            name="printer"
            width="16"
            height="16"
          />
        </template>

        <template #default> Печать </template>
      </YButton>
    </div>
  </div>
</template>

<script setup lang="ts" generic="T extends string | number">
import {
  ISelectColumnTable,
  ISelectColumnTableWithSelect,
  ISelectTablePrintEmit,
  ISelectTablePrintProps
} from '@/UI/Table/interface';
import { computed, onMounted, reactive, ref } from 'vue';

defineOptions({
  name: 'SelectTablePrint'
});

const props = defineProps<ISelectTablePrintProps<T>>();
const emit = defineEmits<ISelectTablePrintEmit<T>>();

const selectedItems = computed<ISelectColumnTable<T>[]>(() =>
  items.value
    .filter(item => item.isSelect)
    .map(item => ({
      label: item.label,
      value: item.value as T
    }))
);

const isCanPrint = computed<boolean>(() => selectedItems.value.length > 0);

const state = reactive<{
  isTotalSelect: boolean;
}>({
  isTotalSelect: false
});
/**
 * Используем ref из-за конфликта generic с reactive
 */
const items = ref<ISelectColumnTableWithSelect<T>[]>([]);

const unmountSelect = (): void => {
  emit('unmount-select', selectedItems.value);
};

const handleSelect = <T extends string | number>(
  item: ISelectColumnTableWithSelect<T>,
  isSelected: boolean
): void => {
  item.isSelect = isSelected;

  checkAndSetTotalSelect();

  unmountSelect();
};

const handleTotalSelect = (isSelected: boolean): void => {
  state.isTotalSelect = isSelected;

  items.value = items.value.map(item => ({
    ...item,
    isSelect: isSelected
  }));

  unmountSelect();
};

const handleCancel = (): void => emit('unmount-cancel');

const handlePrint = (): void => emit('unmount-print');

/**
 * Проверяет и выставляет глобальный селект
 */
const checkAndSetTotalSelect = (): void => {
  let isTotalSelect = items.value.length > 0;

  if (isTotalSelect) isTotalSelect = items.value.every(item => item.isSelect);

  state.isTotalSelect = isTotalSelect;
};

const init = (): void => {
  const cloned: ISelectColumnTable<T>[] = JSON.parse(
    JSON.stringify(props.items)
  );

  items.value = cloned.map<ISelectColumnTableWithSelect<T>>(item => ({
    isSelect: false,
    ...item
  }));
};

onMounted(() => {
  init();
});
</script>

<style scoped>
.select-table-print,
.select-table-print__content {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.select-table-print {
  padding: 15px;

  justify-content: space-between;

  border-top-left-radius: 10px;
  border-bottom-left-radius: 10px;

  background-color: var(--white);
  box-shadow: 0 0 22px 0 rgba(0, 0, 0, 0.03);

  color: var(--black3);
}

.select-table-print__content {
}
.select-table-print__title {
  font-size: 20px;
  font-weight: 700;
}

.select-table-print__warning {
}

.select-table-print__attention {
  color: var(--red6);
}

.select-table-print__table {
}

.select-table-print__head-row {
}

th.select-table-print__th {
  height: 66px;
}
.select-table-print__th_total {
  width: 50px;
}

.select-table-print__th_name {
}

.select-table-print__wrapper {
  display: flex;
  justify-content: center;
}

.select-table-print__checkbox {
}

.select-table-print__search {
}

.select-table-print__row {
}

.select-table-print__td {
}

.select-table-print__bottom {
  position: sticky;
  bottom: 15px;
  z-index: 10;

  padding: 15px;

  display: flex;
  justify-content: center;
  gap: 10px;

  border-radius: 10px;

  background-color: var(--white);
  box-shadow: 0 0 22px 0 rgba(0, 0, 0, 0.07);
}

button.select-table-print__button {
  gap: 10px;
}

:deep(button.select-table-print__button > span) {
  display: flex;
}
</style>
