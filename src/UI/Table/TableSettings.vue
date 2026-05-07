<template>
  <aside class="export-table" :data-testid="`${props.dataTestid}-Aside`">
    <h4 class="export-table__title" :data-testid="`${props.dataTestid}-Title`">
      <slot name="title"> Выбор столбцов </slot>
    </h4>
    <p
      class="export-table__description"
      :data-testid="`${props.dataTestid}-Description`"
    >
      <span>*</span>
      <slot name="description">
        Укажите какие столбцы будут отображаться в таблице
      </slot>
    </p>
    <div class="export-table__table-wrapper">
      <YTable
        class="export-table__table"
        :data-testid="`${props.dataTestid}-Table`"
      >
        <template #head>
          <YHeadTableRow :data-testid="`${props.dataTestid}-Thead-Row`">
            <YTableTh
              class="export-table__table-th export-table__table-th_checkbox"
              :data-testid="`${props.dataTestid}-Thead-Checkbox`"
            >
              <div
                class="export-table__wrapper"
                data-testid="TotalCheckbox-Wrapper"
              >
                <YCheckbox
                  v-model="state.totalChecked"
                  data-testid="Checkbox-AllItems"
                  size="small"
                  :disabled="state.columns.length === 0"
                  @change="handleCheckAll"
                />
              </div>
            </YTableTh>

            <YTableTh
              class="export-table__table-th export-table__table-th_name"
              :data-testid="`${props.dataTestid}-Thead-Name`"
            >
              {{ $tt('exportTable.headerName') }}
            </YTableTh>
          </YHeadTableRow>
        </template>
        <template #search>
          <YSearch
            v-model="state.searchString"
            :data-testid="`${props.dataTestid}-Search`"
            :placeholder="$tt('exportTable.searchPlaceholder')"
          />
        </template>
        <template #body-group>
          <draggableComponent
            v-model="state.columns"
            class="table-yui-kit__body"
            group="positions"
            handle=".drag-handle_active"
            item-key="position"
            style="display: contents"
            tag="tbody"
            :data-testid="`${dataTestid}-Tbody`"
          >
            <template #item="{ element: position, index: pIdx }">
              <YTableRow
                :data-testid="`${props.dataTestid}-TbodyRow${pIdx}`"
                @click="handleSelect(position.field)"
              >
                <YTableTd
                  class="center"
                  :data-testid="`${props.dataTestid}-Tbody-Checkbox${toPascalCase(position.label)}`"
                >
                  <div
                    class="export-table__wrapper"
                    data-testid="Checkbox-Wrapper"
                  >
                    <YCheckbox
                      data-testid="Checkbox-Element"
                      size="small"
                      :model-value="state.checkColumns.has(position.field)"
                      @click.stop
                      @update:model-value="() => handleSelect(position.field)"
                    />
                  </div>
                </YTableTd>

                <YTableTd
                  :data-testid="`${props.dataTestid}-Tbody-Name${toPascalCase(position.label)}`"
                >
                  {{
                    props.translationPrefix
                      ? $tt(`${props.translationPrefix}.${position.field}`)
                      : position.label
                  }}
                </YTableTd>
              </YTableRow>
            </template>
          </draggableComponent>
        </template>
      </YTable>
    </div>
    <div
      class="export-table__table-buttons"
      :data-testid="`${props.dataTestid}-Buttons`"
    >
      <YButton
        class="export-table__table-button export-table__table-button_cancel"
        size="medium"
        type="outline"
        :data-testid="`${props.dataTestid}-Buttons-Cancel`"
        @click="handleCancel"
      >
        {{ $tt('exportTable.buttons.cancel') }}
      </YButton>

      <slot name="active-button">
        <YButton
          class="export-table__table-button"
          size="medium"
          :data-testid="`${props.dataTestid}-Buttons-Print`"
        >
          <template #left-icon>
            <YIcon height="16" name="printer" width="16" />
          </template>

          <template #default> Сохранить </template>
        </YButton>
      </slot>
    </div>
  </aside>
</template>

<script setup lang="ts" generic="T extends string | number, ExportData">
import { reactive, watch, onMounted } from 'vue';
import { $tt } from '@/utils/translate';
import { toPascalCase } from '@/utils';
import {
  ITableSettingsEmits,
  ITableSettingsItems,
  ITableSettingsProps
} from '@/UI/Table/interface';
import draggableComponent from 'vuedraggable';

const props = withDefaults(defineProps<ITableSettingsProps<T, ExportData>>(), {
  dataTestid: 'TableSettings'
});

const emits = defineEmits<ITableSettingsEmits>();

const state = reactive<{
  checkColumns: Set<number | string>;
  columns: ITableSettingsItems<T>[];
  searchString: string;
  totalChecked: boolean;
}>({
  checkColumns: props.checkColumns ?? new Set(),
  columns: [],
  searchString: '',
  totalChecked: false
});

const unmountSelect = (): void => {
  emits('unmount-select', state.checkColumns);
};

const handleCheckAll = (isSelected: boolean | null): void => {
  if (isSelected === null) return;
  if (isSelected) {
    state.columns.forEach(item => state.checkColumns.add(item.field));
  } else state.checkColumns.clear();
  unmountSelect();
  setTotalCheck();
};

const handleSelect = (id: string | number): void => {
  if (state.checkColumns.has(id)) {
    state.checkColumns.delete(id);
  } else {
    state.checkColumns.add(id);
  }
  setTotalCheck();
  unmountSelect();
};

const setTotalCheck = (): void => {
  const chekectColumns = Array.from(state.checkColumns);

  state.totalChecked =
    chekectColumns.length === state.columns.length && chekectColumns.length > 0;
};

const initColumns = (cols: unknown[]): void => {
  state.columns = JSON.parse(JSON.stringify(cols));
};

const handleSearch = (key: string): void => {
  state.checkColumns.clear();
  if (key !== '') {
    state.columns = JSON.parse(
      JSON.stringify(
        props.columns.filter(col =>
          key
            .toLowerCase()
            .split(' ')
            .every(val => {
              const field = props.translationPrefix
                ? $tt(`${props.translationPrefix}.${col.field}`)
                : col.label;

              return field.toLowerCase().includes(val);
            })
        )
      )
    );
    return;
  }
  initColumns(props.columns);
};

watch(
  () => state.searchString,
  () => {
    handleSearch(state.searchString);
  }
);

const handleCancel = (): void => {
  state.checkColumns.clear();
  emits('unmount-cancel');
};

watch(
  () => props.columns,
  newVal => {
    initColumns(newVal);
  },
  { immediate: true }
);

onMounted(() => {
  setTotalCheck();
});
</script>

<style scoped>
aside.export-table {
  display: grid;
  align-content: start;
  padding: 15px;
  box-shadow: 0px 0px 22px 0px #00000008;
  background: var(--white);
  gap: 10px;
  border-radius: 10px;
}

h4.export-table__title,
p.export-table__description {
  margin: 0;
}

h4.export-table__title {
  font-size: 20px;
}

p.export-table__description {
  font-size: 14px;
  & span {
    --red1: var(--error-dark-color);
    color: var(--red1);
  }
}

.export-table__table-buttons {
  width: 100%;
  display: flex;
  gap: 10px;
  padding: 15px;
  justify-content: center;
  background-color: var(--white);
  border-radius: 10px;
  box-shadow: 0px 0px 22px 0px #00000012;
}

.export-table__table-wrapper {
  background: transparent;
  height: calc(100vh - var(--export-table-offset, 350px));
  & .export-table__table {
    max-height: calc(100vh - var(--export-table-offset, 350px));
  }
}

.export-table__table {
  --th-vertical-padding: 25px;
  --th-horizontal-padding: 8px;
  & td,
  th {
    --td-vertical-padding: 11px;
    line-height: 100%;
  }
  & th.export-table__table-th_checkbox {
    width: 50px;
  }
  & th.export-table__table-th_name {
    width: 225px;
  }
}

:deep(tr.table-new-yui-kit__search) {
  --th-vertical-padding: 5px;
  --th-horizontal-padding: 5px;
  & th {
    background: var(--white);
  }
}

button.export-table__table-button {
  gap: 10px;
}

.export-table__wrapper {
  display: flex;
  justify-content: center;
}
</style>
