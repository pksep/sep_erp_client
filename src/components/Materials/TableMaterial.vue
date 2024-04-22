<template>
  <div>
    <div :class="`cont scroll-table scrolls-type-490 ${type}`">
      <QuickFilter
        v-if="attention"
        @attention="unmount_filter_attention"
        @date_first="unmount_filter_time"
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
                :placeholder="`Поиск по наименованиям`"
                @unmount="keySearch"
              />
            </td>
          </tr>
        </tbody>
        <MiniLoader v-if="loader" />
        <tr
          v-else
          v-for="mat in items"
          :class="`td-row ${mat?.ban ? 'del_background' : ''} ${activeTd === mat.id ? 'td-row-all' : ''}`"
          :key="mat"
          @click="
            e => {
              emit('clickMat', mat, type);
              active(mat.id);
            }
          "
        >
          <td>
            {{ mat.name
            }}<span class="exclamation_item" v-if="mat.attention">!</span>
          </td>
        </tr>
        <tr>
          <td>...</td>
        </tr>
      </table>
    </div>
  </div>
</template>
<script setup>
import { onBeforeUnmount, onMounted, ref, toRefs, watch } from 'vue';
import { handleScroll } from '@/js/pagination';
import { useStore } from 'vuex';

const store = useStore();
const emit = defineEmits(['unmount_clear_items', 'clickMat', 'sortToMyObject']);
const props = defineProps({
  items: Array,
  type: String,
  title: String,
  width: String,
  attention: Boolean,
  hide_filter_responsibil: Boolean,
  count: Number,
  pagination_req: String,
  instans: Number,
  subtypeMaterialId: Number,
  typeMaterialId: Number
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
  instans,
  subtypeMaterialId,
  typeMaterialId
} = toRefs(props);

const tableContainerRef = ref(null);
const page = ref(1);
const loader = ref(false);
const seatchString = ref('');
const isTableScrolling = ref(false);
const filterByAttention = ref(false);
const filterByTime = ref(false);
const activeTd = ref(null);

watch(instans, async (newValue, oldValue) => {
  if (newValue !== oldValue) {
    clearPaginationData();
    activeTd.value = null;
    await updateData();
  }
});
watch(typeMaterialId, async (newValue, oldValue) => {
  if (newValue !== oldValue && type.value !== 'typeMaterial') {
    activeTd.value = null;
    clearPaginationData();
    await updateData();
  }
});
watch(subtypeMaterialId, async (newValue, oldValue) => {
  if (newValue !== oldValue && type.value === 'material') {
    activeTd.value = null;
    clearPaginationData();
    await updateData();
  }
});

const unmount_filter_attention = async () => {
  filterByAttention.value = !filterByAttention.value;
  emit('unmount_clear_items');
  await updateData();
};

const unmount_filter_time = async () => {
  filterByTime.value = !filterByTime.value;
  emit('unmount_clear_items');
  await updateData();
};

const active = id => {
  activeTd.value = id;
};

const clearPaginationData = () => {
  seatchString.value = '';
  page.value = 1;
  filterByTime.value = false;
  filterByAttention.value = false;
  emit('unmount_clear_items');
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
    searchString: seatchString.value,
    subtypeMaterialId: subtypeMaterialId.value,
    typeMaterialId: typeMaterialId.value,
    filterByAttention: filterByAttention.value,
    filterByTime: filterByTime.value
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
const callPagination = async event => {
  await handleScroll(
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
  emit('unmount_clear_items');
  await updateData();
  tableContainerRef.value = document.querySelector(`.${type.value}`);
  tableContainerRef.value.addEventListener('scroll', callPagination);
});
onBeforeUnmount(() => {
  tableContainerRef.value.removeEventListener('scroll', callPagination);
});
</script>
