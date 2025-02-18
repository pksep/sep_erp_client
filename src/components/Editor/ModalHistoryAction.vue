<template>
  <YModal
    :open="state.openModal"
<<<<<<< Updated upstream
    @close="handleClose"
    class="modal-history-action right-menu-modal"
=======
    @close="closeModal"
    class="modal-history-action"
>>>>>>> Stashed changes
  >
    <h3 class="modal-history-action__title">История изменений</h3>
    <div
      class="modal-history-action__information"
      v-for="name of props.name"
      :key="name.key"
    >
      <span class="modal-history-action__information-title">
        {{ name.key }}
      </span>
      <span class="modal-history-action__information-text">
        {{ name.value }}
      </span>
    </div>
    <div v-if="state.getActions.length" class="table-yui-kit__border">
      <table class="table-yui-kit">
        <thead>
          <tr class="table-yui-kit__tr">
            <th class="table-yui-kit__th colored" width="25%">Дата</th>
            <th class="table-yui-kit__th colored" width="25%">Пользователь</th>
            <th class="table-yui-kit__th colored" width="50%">Действие</th>
          </tr>
        </thead>
        <tbody>
          <tr
            class="table-yui-kit__tr"
            v-for="action in state.getActions"
            :key="action.id"
          >
            <td class="table-yui-kit__td">
              {{ parseDateHandle(action.createdAt) }}
            </td>
            <td class="table-yui-kit__td">{{ action?.user?.login }}</td>
            <td
              class="table-yui-kit__td"
              v-html="formatForTableHandle(action.action)"
            ></td>
          </tr>
        </tbody>
      </table>
    </div>
    <p v-else>Нет сохраненных действий пользователей</p>
    <MiniLoader v-if="state.loader" />
  </YModal>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * Склад => заказано у поставщиков => создать заказ => поставщик
 * [DiscoveryConditions]:
 * Кликнул на "добавить заказ" => "поставщик"
 */

import { computed, onMounted, onUnmounted, reactive } from 'vue';
import { useActionsStore } from '@/stores/actions';
import { formatForTable } from '@/components/Actions/js/methods';
import { parseDate } from '@sep-erp-server/zod-shared';
import type { IModalHistoryActionProps } from './interfaces/interfaces.ts';
const emit = defineEmits(['close']);

const handleClose = () => {
  setTimeout(() => {
    emit('close');
  }, 0);
};

const actionsStore = useActionsStore();

const props = withDefaults(defineProps<IModalHistoryActionProps>(), {});

const state = reactive({
  loader: false,
  responsible_id: null,
  offset: 0,
  isScrolling: false,
  getActions: computed(() => actionsStore.getActions),
  getActionsCount: computed(() => actionsStore.getActionsCount),
  openModal: false
});

const emits = defineEmits(['close']);

const fetchActions = async () => {
  try {
    state.loader = true;
    await actionsStore.fetchActionsByObject({
      type_object: props.type,
      id_object: props.objectId,
      offset: state.offset
    });
    state.loader = false;
  } catch (err) {
    console.error(err);
  }
};

const closeModal = () => {
  state.openModal = false;

  setTimeout(() => {
    emits('close');
  }, 100);
};

onUnmounted(() => {
  closeModal();
});

/*
const paginationFetch = async () => {
  state.loader = true;
  state.offset += 1;
  await fetchActions();
  state.loader = false;
};

const callPagination = event => {
  handleScroll({
    event,
    fetchFunction: paginationFetch,
    filesCount: state.getActionsCount,
    allFilesLength: state.getActions.length,
    state: state,
    scrollElement: '.scroll-table',
    el: document
  });
};
*/

onMounted(async () => {
  actionsStore.clearAllActions();
<<<<<<< Updated upstream
  await fetchActions();
=======
  fetchActions();
>>>>>>> Stashed changes
  state.openModal = true;
});

const parseDateHandle = str => {
  return str && parseDate(new Date(str));
};

const formatForTableHandle = actions => {
  return formatForTable(actions);
};
</script>

<style scoped>
.right-menu-modal {
  width: max-content;
  display: block;
}
.modal-history-action {
  min-height: 100vh;
  & :deep(.modal-yui-kit__modal-content) {
    display: grid;
    padding: 30px;
    gap: 15px;
  }
  & .modal-history-action__title {
    margin: 0;
    font-weight: bold;
    font-size: 20px;
  }
}

table.table-yui-kit {
  margin: 0;
  border: 0;
}

.modal-history-action__information-title {
  color: var(--text-blue);
  font-weight: 18px;
}

.modal-history-action__information {
  display: grid;
  grid-auto-flow: column;
  justify-content: start;
  gap: 15px;
}
</style>
