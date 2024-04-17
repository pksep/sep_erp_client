<template>
  <div>
    <div :class="`cont scroll-table scrolls-type-490 ${type}`">
      <QuickFilter
        v-if="attention"
        @attention="emit('unmount_attention')"
        @date_first="emit('sortToDate')"
        @my_object="emit('sortToMyObject')"
        :hide_filter_responsibil="hide_filter_responsibil"
      />
      <MiniLoader v-if="loader" />
      <table v-else class="type-table">
        <tbody class="fixed_table_10">
          <tr>
            <th :class="width ? width : 'width-350'">
              {{ title }}
            </th>
          </tr>
          <tr>
            <td>
              <Search
                :placeholder="`Поиск по наименованиям`"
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
  </div>
</template>
<script setup>
import { eSelectSpan } from '@/js/methods';
import { nextTick, onBeforeUnmount, onMounted, ref, toRefs, watch } from 'vue';
import { handleScroll } from '@/js/pagination';
import { useStore } from 'vuex';

const store = useStore();
const emit = defineEmits([
  'unmount_clear_items',
  'unmount_attention',
  'sortToDate',
  'clickMat',
  'sortToMyObject',
  'dbClickMat'
]);
const props = defineProps({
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
} = toRefs(props);

const tableContainerRef = ref(null);
const page = ref(1);
const loader = ref(false);
const seatchString = ref('');
const isTableScrolling = ref(false);
let element = null;

watch(instans, async (newValue, oldValue) => {
  if (newValue !== oldValue) {
    seatchString.value = '';
    emit('unmount_clear_items');
    await updateData();
  }
});

const active = e => {
  element = eSelectSpan(element, e);
};

const keySearch = async key => {
  emit('unmount_clear_items');
  seatchString.value = String(key);
  await updateData();
};

const updateData = async () => {
  loader.value = true;
  await store.dispatch(pagination_req.value, {
    page: page.value,
    instans: instans.value,
    seatchString: seatchString.value
  });
  loader.value = false;
};
const changeTableScroll = parametr => {
  isTableScrolling.value = parametr;
};
const paginationFetch = async () => {
  loader.value = true;
  page.value += 1;
  await updateData();
  loader.value = false;
};
const callPagination = event => {
  handleScroll(
    event,
    paginationFetch,
    count.value,
    items.value.length,
    changeTableScroll,
    isTableScrolling.value,
    `.${type.value}`,
    document
  );
};
onMounted(async () => {
  await nextTick();
  await updateData();
  tableContainerRef.value = document.querySelector(`.${type.value}`);
  tableContainerRef.value.addEventListener('scroll', callPagination);
});
onBeforeUnmount(() => {
  tableContainerRef.value.removeEventListener('scroll', callPagination);
});
</script>
