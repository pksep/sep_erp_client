<template>
  <div
    :class="`cont scroll-table scrolls-type-490 ${props.type} DynamicComponentTable-DynamicComponentTable-root`"
    data-testid="DynamicComponentTable-root"
  >
    <QuickFilter
      v-if="props.attention"
      @attention="emit('unmount_attention')"
      @date_first="emit('sortToDate')"
      @my_object="emit('sortToMyObject')"
      :hide_filter_responsibil="props.hide_filter_responsibil"
      data-testid="DynamicComponentTable-QuickFilter"
    />
    <table class="type-table" data-testid="DynamicComponentTable-type-table">
      <tbody
        class="fixed_table_10"
        data-testid="DynamicComponentTable-fixed_table_10"
      >
        <tr data-testid="DynamicComponentTable-title-row">
          <th :class="props.width" data-testid="DynamicComponentTable-title-th">
            {{ props.title }}
          </th>
        </tr>
        <tr data-testid="DynamicComponentTable-search-row">
          <td data-testid="DynamicComponentTable-search-td">
            <Search
              :placeholder="`Поиск по ${props.items.length} наименованиям`"
              @unmount="keySearch"
              data-testid="DynamicComponentTable-search-component"
            />
          </td>
        </tr>
      </tbody>
      <tbody>
        <tr
          v-for="mat in props.items"
          :class="`td-row ${mat?.ban ? 'del_background' : ''}`"
          :key="mat"
          @click="
            e => {
              active(e.target);
              emit('clickMat', mat, props.type ? props.type : '');
            }
          "
          @dblclick="
            e => {
              active(e.target);
              emit('dbClickMat', mat, props.type ? props.type : '');
            }
          "
          data-testid="DynamicComponentTable-item-row"
        >
          <td data-testid="DynamicComponentTable-item-td">
            {{ mat.name
            }}<span
              class="exclamation_item"
              v-if="mat.attention"
              data-testid="DynamicComponentTable-item-exclamation"
              >!</span
            >
          </td>
        </tr>
        <tr class="td-row" data-testid="DynamicComponentTable-ellipsis-row">
          <td data-testid="DynamicComponentTable-ellipsis-td">...</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
<script setup lang="ts">
import { eSelectSpan } from '@sep-erp-server/zod-shared';
import { reactive } from 'vue';
import { IDynamicComponentTableProps } from '@/UI/interfaces/interfaces';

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
  width: 'width-350',
  hide_filter_responsibil: true,
  attention: false,
  type: ''
});

const state = reactive({
  element: null
});

const active = e => {
  state.element = eSelectSpan(state.element, e);
};

const keySearch = key => {
  emit('search', String(key));
};
</script>
