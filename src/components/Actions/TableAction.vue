<template>
  <div class="scroll-table" ref="scrollRef">
    <table>
      <thead class="fixed_table_10">
        <th>Дата и Время</th>
        <th>Инициатор</th>
        <th>Тип объекта</th>
        <th>Действие</th>
      </thead>
      <tbody>
        <tr
          class="td-row"
          v-for="item of state.getActions"
          :key="item.id"
          @click="showAction(item)"
        >
          <td class="center">
            {{ new Date(item.createdAt).toLocaleString('ru-RU') }}
          </td>
          <td class="center">{{ item?.user?.login }}</td>
          <td class="center">{{ typeObjectsHandle(item) }}</td>
          <td
            class="center action-description"
            v-html="formatForTables(item.action)"
          ></td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup lang="ts">
import {
  computed,
  nextTick,
  onMounted,
  onUnmounted,
  reactive,
  ref,
  watch
} from 'vue';
import { formatForTable } from '@/components/Actions/js/methods';
import { useActionsStore } from '@/stores/actions';
import { handleScroll } from '@/utils/pagination';
import { ITableActionProps } from '@/components/Actions/interfaces/interfaces';

const actionsStore = useActionsStore();
const props = withDefaults(defineProps<ITableActionProps>(), {});

const state = reactive({
  loader: false,
  responsible_id: null,
  id_object: null,
  offset: 0,
  isScrolling: false,
  getActions: computed(() => actionsStore.getActions),
  getActionsCount: computed(() => actionsStore.getActionsCount)
});
const scrollRef = ref(null);

watch(
  () => props.type,
  async () => {
    actionsStore.clearAllActions();
    state.offset = 0;
    await fetchActions();
  }
);
watch(
  () => props.responsibleUserId,
  async () => {
    actionsStore.clearAllActions();
    state.offset = 0;
    await fetchActions();
  }
);

const typeObjectsHandle = ({ type_object }) => {
  return Object.assign(props.typeObjects)[type_object];
};

const showAction = item => {
  console.log(item);
};

const formatForTables = actions => {
  return formatForTable(actions);
};

const fetchActions = async () => {
  try {
    state.loader = true;
    await actionsStore.fetchActionsByObject({
      type_object: props.type,
      responsible_id: props.responsibleUserId,
      id_object: state.id_object,
      offset: state.offset
    });
    state.loader = false;
  } catch (err) {
    console.error(err);
  }
};

const paginationFetch = async () => {
  state.loader = true;
  state.offset += 1;
  await fetchActions();
  state.loader = false;
};

const changeScroll = parametr => {
  state.isScrolling = parametr;
};

const callPagination = event => {
  if (scrollRef.value) {
    handleScroll({
      event,
      fetchFunction: paginationFetch,
      filesCount: state.getActionsCount,
      allFilesLength: state.getActions.length,
      changeIsScrol: changeScroll,
      isScrolling: state.isScrolling,
      scrollElement: '.scroll-table',
      el: document
    });
  }
};

onMounted(async () => {
  actionsStore.clearAllActions();
  fetchActions();
  scrollRef.value = document.querySelector('.scroll-table');

  nextTick(() => {
    if (scrollRef.value) {
      scrollRef.value.addEventListener('scroll', callPagination);
    }
  });
});

onUnmounted(() => {
  nextTick(() => {
    if (scrollRef.value) {
      scrollRef.value.removeEventListener('scroll', callPagination);
    }
  });
});
</script>

<style scoped>
.scroll-table {
  width: 80%;
  height: 80vh;
}
.scroll-table > table {
  width: 100%;
  margin-top: 0px;
}
.scroll-table > table * {
  font-size: 16px;
}
.scroll-table .action-description > p {
  margin: 0px !important;
  padding: 0px;
  text-align: start;
}
</style>
