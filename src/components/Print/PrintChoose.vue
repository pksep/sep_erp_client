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
      <YTableSimple
        :data-testid="`${props.dataTestid}-Table`"
        class="print-choose__table"
      >
        <template #head>
          <YHeadTableRow :data-testid="`${props.dataTestid}-Thead-Row`">
            <YTableTh
              class="print-choose__table-th__checkbox"
              :data-testid="`${props.dataTestid}-Thead-Checkbox`"
            >
              <YCheckbox size="small" data-testid="Checkbox-AllItems" />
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
          >
            <YTableTd :data-testid="`${props.dataTestid}-Tbody-Checkbox${idx}`">
              <YCheckbox size="small" data-testid="Checkbox-Element" />
            </YTableTd>
            <YTableTd :data-testid="`${props.dataTestid}-Tbody-Column${idx}`">
              {{ col.label }}
            </YTableTd>
          </YTableRow>
        </template>
      </YTableSimple>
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
      >
        {{ $tt('printChoose.buttons.cancel') }}
      </YButton>
      <YButton
        class="print-choose__table-buttons__print"
        :data-testid="`${props.dataTestid}-Buttons-Print`"
        type="outline"
        size="medium"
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
import type { IPrintChooseProps } from './interfaces/interfaces';
import { $tt } from '@/utils/translate';

const props = withDefaults(defineProps<IPrintChooseProps>(), {
  dataTestid: 'PrintChoose'
});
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
  justify-items: center;
  background-color: var(--white);
  border-radius: 10px;
  box-shadow: 0px 0px 22px 0px #00000012;
}

.print-choose__table-wrapper {
  background: transparent;
  min-height: calc(100vh);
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
</style>
