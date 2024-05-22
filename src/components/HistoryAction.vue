<template>
  <div class="right-menu-modal">
    <div :class="destroyModalLeft" @click="destroyModalF('unmount')"></div>
    <div :class="destroyModalRight">
      <div :style="hiddens">
        <div>
          <h3>История изменений</h3>
          <p>
            <span style="font-weight: bold">&nbsp;{{ props.name }}</span>
          </p>
          <div
            v-if="state.getActions.length"
            class="scroll-table1"
            ref="scrollRef"
          >
            <table>
              <tr>
                <th>Дата</th>
                <th>Пользователь</th>
                <th>Дейстие</th>
              </tr>
              <tr v-for="action in state.getActions" :key="action.id">
                <td style="width: 25%">
                  {{ parseDateHandle(action.createdAt) }}
                </td>
                <td>{{ action?.user.login }}</td>
                <td
                  style="width: 50%"
                  v-html="formatForTableHandle(action.action)"
                ></td>
              </tr>
            </table>
          </div>

          <p v-else style="text-align: center">
            Нет сохраненных действий пользователей.
          </p>

          <MiniLoader v-if="state.loader" />
        </div>
      </div>
    </div>
  </div>
</template>
<script setup>
import { computed, nextTick, onMounted, onUnmounted, reactive, ref } from 'vue';
import { useActionsStore } from '@/stores/actions.ts';
import { handleScroll } from '@/js/pagination';
import { parseDate } from '@/js/';
import { formatForTable } from './Actions/js/methods';
import { useModal } from '@/extensions/useModal';

const actionsStore = useActionsStore();

const emit = defineEmits([]);
const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emit);
const props = defineProps({
  type: { type: String },
  object_id: { type: Number },
  name: { type: String }
});

const state = reactive({
  loader: false,
  responsible_id: null,
  offset: 0,
  isScrolling: false,
  getActions: computed(() => actionsStore.getActions),
  getActionsCount: computed(() => actionsStore.getActionsCount)
});
const scrollRef = ref(null);

const fetchActions = async () => {
  try {
    state.loader = true;
    await actionsStore.fetchActionsByObject({
      type_object: props.type,
      id_object: props.object_id,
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
    handleScroll(
      event,
      paginationFetch,
      state.getActionsCount,
      state.getActions.length,
      changeScroll,
      state.isScrolling,
      '.scroll-table1',
      document
    );
  }
};

onMounted(async () => {
  actionsStore.clearAllActions();
  fetchActions();
  scrollRef.value = document.querySelector('.scroll-table1');

  nextTick(() => {
    if (scrollRef.value) {
      scrollRef.value.addEventListener('scroll', callPagination);
    }
  });
});
const parseDateHandle = str => {
  return str && parseDate(new Date(str));
};

const formatForTableHandle = actions => {
  return formatForTable(actions);
};
onUnmounted(() => {
  nextTick(() => {
    if (scrollRef.value) {
      scrollRef.value.removeEventListener('scroll', callPagination);
    }
  });
});
</script>

<style scoped>
.scroll-table1 {
  user-select: none;
  width: 100%;
  height: 70vh !important;
  overflow-y: scroll;
}
</style>
