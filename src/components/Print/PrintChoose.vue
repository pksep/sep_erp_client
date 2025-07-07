<template>
  <aside class="print-choose" :data-testid="`${props.dataTestid}-PrintChoose`">
    <h4 class="print-choose__title" :data-testid="`${props.dataTestid}-Titile`">
      {{ $tt('printChoose.title') }}
    </h4>
    <p
      class="print-choose__description"
      :data-testid="`${props.dataTestid}-Description`"
    >
      <span>*</span>{{ $tt('printChoose.description') }}
    </p>
    <div class="print-choose__table-wrapper">
      <YTable
        :data-testid="`${props.dataTestid}-Table`"
        class="print-choose__table"
      >
        <template #head>
          <YHeadTableRow :data-testid="`${props.dataTestid}-Thead-Row`">
            <YTableTh
              class="print-choose__table-th__checkbox"
              :data-testid="`${props.dataTestid}-Thead-Checkbox`"
            >
              <YCheckbox
                @change="checkAll"
                :model-value="state.checkColumns.size === props.columns.length"
                size="small"
                data-testid="Checkbox-AllItems"
              />
            </YTableTh>
            <YTableTh
              class="print-choose__table-th__name"
              :data-testid="`${props.dataTestid}-Thead-Name`"
            >
              {{ $tt('printChoose.headerName') }}
            </YTableTh>
          </YHeadTableRow>
        </template>
        <template #search>
          <YSearch
            :placeholder="$tt('printChoose.searchPlaceholder')"
            :data-testid="`${props.dataTestid}-Search`"
          />
        </template>
        <template #body>
          <YTableRow
            v-for="(col, idx) of props.columns"
            :key="idx"
            :data-testid="`${props.dataTestid}-TbodyRow${idx}`"
            @click="getCheckColumn(idx)"
          >
            <YTableTd
              class="center"
              :data-testid="`${props.dataTestid}-Tbody-Checkbox${toPascalCase(col.label)}`"
            >
              <YCheckbox
                :model-value="state.checkColumns.has(idx)"
                @update:model-value="() => getCheckColumn(idx)"
                @click.stop
                size="small"
                data-testid="Checkbox-Element"
              />
            </YTableTd>
            <YTableTd
              :data-testid="`${props.dataTestid}-Tbody-Name${toPascalCase(col.label)}`"
            >
              {{ $tt(`${props.translationPrefix}.${col.label}`) }}
            </YTableTd>
          </YTableRow>
        </template>
      </YTable>
    </div>
    <div
      class="print-choose__table-buttons"
      :data-testid="`${props.dataTestid}-Buttons`"
    >
      <YButton
        class="print-choose__table-buttons__cancel"
        :data-testid="`${props.dataTestid}-Buttons-Cancel`"
        type="primary"
        size="medium"
        @click="cancel"
      >
        {{ $tt('printChoose.buttons.cancel') }}
      </YButton>
      <YButton
        class="print-choose__table-buttons__print"
        :data-testid="`${props.dataTestid}-Buttons-Print`"
        type="outline"
        size="medium"
        @click="printColumns"
      >
        <template #left-icon>
          <YIcon name="printer" width="16" height="16" />
        </template>
        {{ $tt('printChoose.buttons.print') }}
      </YButton>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { reactive } from 'vue';
import print from 'print-js';

import { $tt } from '@/utils/translate';
import { toPascalCase } from '@/utils';

import type {
  IPrintChooseProps,
  IPrintChooseEmits
} from './interfaces/interfaces';

const props = withDefaults(defineProps<IPrintChooseProps>(), {
  dataTestid: 'PrintChoose'
});

const emits = defineEmits<IPrintChooseEmits>();

const state = reactive<{ checkColumns: Set<number> }>({
  checkColumns: new Set()
});

const checkAll = (val: boolean | null): void => {
  if (val === null) return;
  if (val) props.columns.forEach((_, inx) => state.checkColumns.add(inx));
  else state.checkColumns.clear();
};

const getCheckColumn = (id: number): void => {
  if (state.checkColumns.has(id)) {
    state.checkColumns.delete(id);
  } else {
    state.checkColumns.add(id);
  }
  emits('choose-columns', getChecked());
};

const cancel = (): void => {
  emits('close');
};

const camelToKebab = (str: string): string => {
  return str.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase();
};

const getChecked = (): string[] => {
  const kebabLabels = Array.from(state.checkColumns)
    .map((index: number) => props.columns[index].label)
    .map(label => camelToKebab(`${props.translationPrefix}-${label}`));
  return kebabLabels;
};

const getUnChecked = (): string[] => {
  const kebabLabels = props.columns
    .filter((_, inx) => !state.checkColumns.has(inx))
    .map(col => camelToKebab(`${props.translationPrefix}-${col.label}`));
  return kebabLabels;
};

const printColumns = (): void => {
  const getUncheckedItems = getUnChecked();
  const ignoreElements = props.ignoreElements ? props.ignoreElements : [];
  print({
    printable: `${camelToKebab(props.translationPrefix)}-body`,
    type: 'html',
    targetStyles: ['*'],
    documentTitle: $tt(`${props.translationPrefix}.title`),
    ignoreElements: [
      ...getUncheckedItems,
      'table-checkbox',
      'table-popover',
      'table-search',
      ...ignoreElements
    ]
  });
};
</script>

<style scoped>
aside.print-choose {
  display: grid;
  padding: 15px;
  box-shadow: 0px 0px 22px 0px #00000008;
  background: var(--white);
  gap: 10px;
  border-radius: 10px;
}

h4.print-choose__title,
p.print-choose__description {
  margin: 0;
}

h4.print-choose__title {
  font-size: 20px;
}

p.print-choose__description {
  font-size: 14px;
  & span {
    --red1: #f42c2b;
    color: var(--red1);
  }
}

.print-choose__table-buttons {
  display: flex;
  gap: 10px;
  padding: 15px;
  justify-content: center;
  background-color: var(--white);
  border-radius: 10px;
  box-shadow: 0px 0px 22px 0px #00000012;
}

.print-choose__table-wrapper {
  background: transparent;
  height: calc(100vh - 310px);
  & .print-choose__table {
    max-height: calc(100vh - 330px);
  }
}

.print-choose__table {
  --th-vertical-padding: 24px;
  --th-horizontal-padding: 8px;
  & td,
  th {
    line-height: 100%;
  }
  & th.print-choose__table-th__checkbox {
    width: 50px;
  }
  & th.print-choose__table-th__name {
    width: 232px;
  }
}

:deep(tr.table-new-yui-kit__search) {
  --th-vertical-padding: 5px;
  --th-horizontal-padding: 5px;
  & th {
    background: var(--white);
  }
}
</style>
