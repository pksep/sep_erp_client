<template>
  <YTable class="table-action" is-show-vertical-scroll>
    <template #head>
      <YHeadTableRow class="table-action__head-row">
        <YTableTh class="table-action__th table-action__cell" />

        <YTableTh class="table-action__th table-action__cell">
          Дата и время
        </YTableTh>

        <YTableTh class="table-action__th table-action__cell">
          Инициатор
        </YTableTh>

        <YTableTh class="table-action__th table-action__cell">
          Тип объекта
        </YTableTh>

        <YTableTh class="table-action__th table-action__cell">
          Действие
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #body>
      <YTableRow
        v-for="(action, idx) in actions"
        :key="action.id"
        class="table-action__row"
      >
        <YTableTd class="table-action__td table-action__cell">
          <YTooltip
            class="table-action__tooltip"
            hint="Документы"
            :position="idx ? 'top-left' : 'left-center'"
          >
            <YPopover :options="popoverOptions" class="table-action__popover" />
          </YTooltip>
        </YTableTd>

        <YTableTd class="table-action__td table-action__cell">
          {{ new Date(action.createdAt).toLocaleString() }}
        </YTableTd>

        <YTableTd class="table-action__td table-action__cell">{{
          action?.user?.login
        }}</YTableTd>

        <YTableTd class="table-action__td table-action__cell">
          {{ $tt('entityNames', action?.type_object) }}
        </YTableTd>

        <YTableTd class="table-action__td table-action__cell">
          {{ action?.action?.join(', \n') }}
        </YTableTd>
      </YTableRow>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import { ITableActionNewProps } from '@/components/Actions/interfaces/interfaces';
import { IPopoverOption } from 'sep-yui/dist/components/Popover/interface/interface';

defineOptions({
  name: 'TableActionNew'
});
defineProps<ITableActionNewProps>();

const popoverOptions: IPopoverOption[] = [
  {
    value: 'Документы',
    function: () => {
      console.log('Документы');
    }
  }
];
</script>

<style scoped>
.table-action {
  padding: 15px 6px 15px 15px;
  border-radius: 5px;
}

.table-action__th {
  --th-vertical-padding: 25px;
}
:deep(.table-action__th.table-th) {
  line-height: 100%;
}

.table-action__th:first-child {
  --th-horizontal-padding: 0px;
  --th-vertical-padding: 0px;
}

.table-action__cell {
  word-wrap: break-word;
}

.table-action__cell:first-child {
  width: 28px;
  min-width: 28px;
}

.table-action__cell:nth-child(2) {
  width: 14.503263234%;
}

.table-action__cell:nth-child(3) {
  width: 18.854242204%;
}

.table-action__cell:nth-child(4) {
  width: 24.655547498%;
}

.table-action__cell:nth-child(5) {
  width: 39.883973894%;
}

.table-action__row {
  min-height: 40px;
}

.table-action__td:first-child {
  --td-vertical-padding: 0px;
  --td-horizontal-padding: 0px;
}

.table-action__tools-wrapper {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
}

.table-action__td .table-action__tooltip {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

:deep(.table-action__tooltip:has(.active-yui-kit) .tooltip-yui-kit__hint) {
  visibility: hidden;
}
</style>
