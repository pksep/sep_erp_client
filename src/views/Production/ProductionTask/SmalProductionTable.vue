<template>
  <div data-testid="TaskTable-Container">
    <YTable data-testid="TaskTable-Table">
      <template #colspan>
        <col style="width: 90px" />
        <col style="width: 102px" />
        <col />
        <col style="width: 30px" />
      </template>
      <template #head>
        <YHeadTableRow data-testid="TaskTable-Tr">
          <YTableTh
            class="small-production-table__th"
            data-testid="TaskTable-Th-Number"
            >Номер ПЗ</YTableTh
          >

          <YTableTh
            class="small-production-table__th"
            data-testid="TaskTable-Th-NumberPZ"
            >Дата создания</YTableTh
          >

          <YTableTh
            class="small-production-table__th"
            data-testid="TaskTable-Th-NumberPZ"
            >Описание</YTableTh
          >

          <YTableTh
            class="small-production-table__th"
            data-testid="TaskTable-Th-NumberPZ"
          />
        </YHeadTableRow>
      </template>
      <template #body>
        <YTableRow
          v-for="(item, inx) of props.items"
          :key="inx"
          data-testid="TaskTable-Tbody-Tr"
          :class="{
            'td-row': true,
            'td-row-all': item === state.selectItem,
            tooltip: true
          }"
          @click="click(item)"
          @dblclick="dbClick(item)"
        >
          <YTableTd
            class="small-production-table__td"
            data-testid="TaskTable-Td-Number"
          >
            <ProductionTaskNumber :production-task-id="item.id" />
          </YTableTd>

          <YTableTd
            class="small-production-table__td"
            data-testid="TaskTable-Td-NumberPZ"
          >
            {{ getLocalDate(item?.due_data, '-') }}
          </YTableTd>

          <YTableTd
            class="small-production-table__td"
            data-testid="TaskTable-Td-due_data"
          >
            {{ item?.description }}
          </YTableTd>

          <YTableTd
            class="center small-production-table__td"
            data-testid="TaskTable-Td-description"
          >
            <div class="small-production-table__wrapper">
              <YButton
                class="delete-button"
                size="little"
                type="ghost"
                @click="emits('unmount-remove', item)"
              >
                <YIcon name="delete-small" :height="20" :width="20" />
              </YButton>
            </div>
          </YTableTd>
        </YTableRow>
      </template>
    </YTable>
  </div>
</template>

<script setup lang="ts">
import { getLocalDate } from '@/utils/date/date-to-locale';
import { ModelProductionTask } from '@pksep/zod-shared';
import { reactive } from 'vue';
import ProductionTaskNumber from '@/components/ProductionTask/ProductionTaskNumber.vue';

interface ISmallTaskTableProps {
  items: ModelProductionTask[];
}

const props = withDefaults(defineProps<ISmallTaskTableProps>(), {
  items: () => []
});

const state = reactive({
  selectItem: null,
  currentPage: 0
});

const emits = defineEmits([
  'unmount-click',
  'unmount-dbclick',
  'unmount-remove'
]);

const dbClick = (item: any): void => {
  state.selectItem = item;

  emits('unmount-dbclick', item);
};

const click = (item: any): void => {
  state.selectItem = item;

  emits('unmount-click', item);
};
</script>

<style scoped>
.delete-button {
  padding: 2px !important;
  min-height: 24px;
  background-color: transparent;

  & .icon-yui-kit {
    color: var(--status-errorDark);
  }
}

.table-td {
  word-break: break-word !important;
}

.small-production-table__th {
  font-size: 12px;
  letter-spacing: 0;
  height: 30px;
}

.small-production-table__wrapper {
  display: flex;
  justify-content: center;
}
</style>
