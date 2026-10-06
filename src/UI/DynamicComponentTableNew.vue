<template>
  <div :data-testid>
    <YTable class="table-yui-kit" :data-testid="`${dataTestid}-Element-Table`">
      <template #head>
        <YHeadTableRow :data-testid="`${dataTestid}-Element-Thead-TableRow`">
          <YTableTh
            class="dynamic-component-table-new__th"
            :data-testid="`${dataTestid}-Element-Thead-Title`"
            :data-tour-id="`${tourIdPrefix}-Column-Naimenovanie-1`"
          >
            {{ props.title }}
          </YTableTh>
        </YHeadTableRow>
      </template>

      <template #search>
        <YSearch
          show-history
          :data-testid="`${dataTestid}-Element-TableRow-TdSearch-SearchInput`"
          :data-tour-id="`${tourIdPrefix}-Filter-PoiskPoNaimenovaniyu-1`"
          :placeholder="`Поиск по наименованию`"
          @enter="keySearch"
        />
      </template>

      <template #body>
        <YTableRow
          v-for="mat in props.items"
          :key="mat?.id"
          :class="[
            'table-yui-kit__tr',
            { active: props.selectedItemId === mat?.id }
          ]"
          :data-testid="`${dataTestid}-Element-Table-Tbody-TableRow${mat?.id}`"
          @click="emit('clickMat', mat, props.type ? props.type : '')"
        >
          <YTableTd
            class="dynamic-component-table-new__td"
            :data-testid="`${dataTestid}-Element-Table-Tbody-TableRow${mat?.id}-Td`"
          >
            {{ mat?.name
            }}<AlertTriangle
              v-if="mat?.attention"
              :data-testid="`${dataTestid}-Element-Table-Tbody-TableRow${mat?.id}-Td-Attention`"
              :text="mat?.description"
            />
          </YTableTd>
        </YTableRow>
      </template>
    </YTable>
  </div>
</template>
<script setup lang="ts">
import { IDynamicComponentTableProps } from '@/UI/interfaces/interfaces';
import AlertTriangle from './AlertTriangle.vue';

const emit = defineEmits([
  'search',
  'unmount_attention',
  'sortToDate',
  'sortToMyObject',
  'clickMat',
  'dbClickMat'
]);

const props = withDefaults(defineProps<IDynamicComponentTableProps>(), {
  items: () => [],
  hide_filter_responsibil: true,
  attention: false,
  type: '',
  selectedItemId: 0,
  dataTestid: 'DynamicComponentTableNew',
  tourIdPrefix: 'DynamicComponentTableNew'
});

const keySearch = (key: string) => {
  emit('search', key);
};
</script>
<style scoped>
table.table-yui-kit tbody.table-yui-kit__tbody {
  width: calc(100% + 10px);

  & tr.table-yui-kit__tr {
    width: 100%;
  }
}

.dynamic-component-table-new__th {
  height: 40px;
}

.dynamic-component-table-new__td {
  height: 40px;
}
</style>
