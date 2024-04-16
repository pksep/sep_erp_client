<template>
  <div class="cont scroll-table scrolls-type-490">
    <QuickFilter
      v-if="attention"
      @attention="emit('unmount_attention')"
      @date_first="emit('sortToDate')"
      @my_object="emit('sortToMyObject')"
      :hide_filter_responsibil="hide_filter_responsibil"
    />
    <table class="type-table">
      <tbody class="fixed_table_10">
        <tr>
          <th :class="width ? width : 'width-350'">
            {{ title }}
          </th>
        </tr>
        <tr>
          <td>
            <Search
              :placeholder="`Поиск по ${items.length} наименованиям`"
              @unmount="keySearch"
            />
          </td>
        </tr>
      </tbody>
      <tr
        v-for="mat in items"
        :class="`td-row ${mat?.ban ? 'del_background' : ''}`"
        :key="mat"
        @click="
          e => {
            active(e.target);
            emit('clickMat', mat, type);
          }
        "
        @dblclick="
          e => {
            active(e.target);
            emit('dbClickMat', mat, type);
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
    </table>
  </div>
</template>
<script setup>
import { eSelectSpan } from '@/js/methods';
import { onMounted, ref } from 'vue';
import { useStore } from 'vuex';

const store = useStore();
const emit = defineEmits([
  'search',
  'unmount_attention',
  'sortToDate',
  'clickMat',
  'sortToMyObject',
  'dbClickMat'
]);
const {
  items,
  type,
  title,
  width,
  attention,
  hide_filter_responsibil,
  count,
  pagination_req,
  instans
} = defineProps({
  items: Array,
  type: String,
  title: String,
  width: String,
  attention: Boolean,
  hide_filter_responsibil: Boolean,
  count: Number,
  pagination_req: String,
  instans: Number
});

const page = ref(1);
let element = null;

const active = e => {
  element = eSelectSpan(element, e);
};

const keySearch = key => {
  emit('search', String(key));
};

onMounted(async () => {
  if (pagination_req) {
    await store.dispatch(pagination_req, { page: page.value, instans });
  }
});
</script>
