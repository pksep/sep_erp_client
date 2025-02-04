<template>
  <div>
    <div class="table-yui-kit__border">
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
                :placeholder="`Поиск по наименованию`"
                @input="keySearch"
              />
            </td>
          </tr>
        </thead>
        <tbody
          class="table-yui-kit__tbody table-yui-kit__tbody-with-scroll table-file-body"
        >
          <tr
            v-for="mat in props.items"
            class="table-yui-kit__tr"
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
            <td class="table-yui-kit__td">
              {{ mat?.name
              }}<span class="exclamation_item" v-if="mat?.attention">!</span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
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

const keySearch = (key: string) => {
  emit('search', key);
};
</script>
<style scoped>
@import url('@/assets/style/base-pagination-table-globals.css');
</style>
