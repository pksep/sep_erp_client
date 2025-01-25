<template>
    <div :class="`cont scroll-table scrolls-type-490 ${props.type} DynamicComponentTable-DynamicComponentTable-root`">
      <QuickFilter
        v-if="props.attention"
        @attention="emit('unmount_attention')"
        @date_first="emit('sortToDate')"
        @my_object="emit('sortToMyObject')"
        :hide_filter_responsibil="props.hide_filter_responsibil"
      />
      <table class="type-table">
        <tbody class="fixed_table_10">
          <tr>
            <th :class="props.width">
              {{ props.title }}
            </th>
          </tr>
          <tr>
            <td>
              <Search
                :placeholder="`Поиск по ${props.items.length} наименованиям`"
                @unmount="keySearch"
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
          >
            <td>
              {{ mat.name
              }}<span class="exclamation_item" v-if="mat.attention">!</span>
            </td>
          </tr>
          <tr class="td-row">
            <td>...</td>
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
