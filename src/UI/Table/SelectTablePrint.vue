<template>
  <div class="select-table-print">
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
          <YTableTh class="select-table-print__th select-table-print__th_total">
            <div class="select-table-print__wrapper">
              <YCheckbox
                v-model="state.isTotalSelect"
                class="select-table-print__checkbox"
                size="small"
              />
            </div>
          </YTableTh>

          <YTableTh class="select-table-print__th select-table-print__th_name">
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
                v-model="item.value"
                class="select-table-print__checkbox"
                size="small"
              />
            </div>
          </YTableTd>

          <YTableTd class="select-table-print__td">
            {{ item.label }}
          </YTableTd>
        </YTableRow>
      </template>
    </YTable>

    <div class="select-table-print__bottom">
      <YButton class="select-table-print__button" type="outline">
        Отменить
      </YButton>

      <YButton class="select-table-print__button">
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

<script setup lang="ts" generic="T">
import {
  ISelectColumnTable,
  ISelectColumnTableWithSelect,
  ISelectTablePrintProps
} from '@/UI/Table/interface';
import { onMounted, reactive, ref } from 'vue';

defineOptions({
  name: 'SelectTablePrint'
});

const props = defineProps<ISelectTablePrintProps<T>>();

const state = reactive<{
  isTotalSelect: boolean;
}>({
  isTotalSelect: false
});
/**
 * Используем ref из-за конфликта generic с reactive
 */
const items = ref<ISelectColumnTableWithSelect<T>[]>([]);

const handleSelect = <T,>(
  item: ISelectColumnTableWithSelect<T>,
  isSelected: boolean
): void => {
  item.isSelect = isSelected;

  checkAndSetTotalSelect();
};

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
.select-table-print {
  display: flex;
  flex-direction: column;
  gap: 15px;

  height: 400px;
  padding: 15px;

  border-top-left-radius: 10px;
  border-bottom-left-radius: 10px;

  background-color: var(--white);
  box-shadow: 0 0 22px 0 rgba(0, 0, 0, 0.03);

  color: var(--black3);
}
.select-table-print__title {
}

.select-table-print__warning {
  height: 600px;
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
  bottom: 0;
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
