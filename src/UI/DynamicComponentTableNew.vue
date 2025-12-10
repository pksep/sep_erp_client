<template>
  <div>
    <div
      class="table-yui-kit__border"
      :data-testid="`${props.dataTestid}-Element-Modifier`"
    >
      <table class="table-yui-kit">
        <thead class="table-yui-kit__thead">
          <tr class="table-yui-kit__tr">
            <th class="table-yui-kit__th colored">
              {{ props.title }}
            </th>
          </tr>
          <tr class="table-yui-kit__tr">
            <td class="table-yui-kit__td table-yui-kit__td-search">
              <YSearch
                show-history
                :placeholder="`Поиск по наименованию`"
                @enter="keySearch"
              />
            </td>
          </tr>
        </thead>
        <tbody
          class="table-yui-kit__tbody table-yui-kit__tbody-with-scroll table-file-body"
        >
          <tr
            v-for="mat in props.items"
            :key="mat?.id"
            :class="[
              'table-yui-kit__tr',
              { active: props.selectedItemId === mat?.id }
            ]"
            @click="emit('clickMat', mat, props.type ? props.type : '')"
          >
            <td class="table-yui-kit__td">
              {{ mat?.name
              }}<AlertTriangle v-if="mat?.attention" :text="mat?.description" />
            </td>
          </tr>
        </tbody>
      </table>
    </div>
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
  selectedItemId: 0
});

const keySearch = (key: string) => {
  emit('search', key);
};
</script>
<style scoped>
@import url('@/assets/style/base-pagination-table-globals.css');

table.table-yui-kit tbody.table-yui-kit__tbody {
  width: calc(100% + 10px);

  & tr.table-yui-kit__tr {
    width: 100%;
  }
}
</style>
