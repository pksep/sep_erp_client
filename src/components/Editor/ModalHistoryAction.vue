<template>
  <YModal
    :open="state.openModal"
    @close="handleClose"
    class="modal-history-action"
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
            <th class="table-yui-kit__th colored" style="width: 185px">Дата</th>
            <th class="table-yui-kit__th colored" style="width: 210px">
              Пользователь
            </th>
            <th class="table-yui-kit__th colored" style="width: 303px">
              Действие
            </th>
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

import { computed, onMounted, reactive } from 'vue';
import { useActionsStore } from '@/stores/actions';
import { formatForTable } from '@/components/Actions/js/methods';
import { parseDate } from '@sep-erp-server/zod-shared';
import type { IModalHistoryActionProps } from './interfaces/interfaces.ts';

const handleClose = () => {
  closeModal();
};

const actionsStore = useActionsStore();

const props = withDefaults(defineProps<IModalHistoryActionProps>(), {});

const state = reactive({
  loader: false,
  openShow: false,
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
  emits('close');
};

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
  await fetchActions();
  fetchActions();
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
.modal-history-action {
  width: var(--history-action-width, max-content);
  display: grid;
  position: fixed;
  z-index: 11;
  align-content: start;
  & :deep(.modal-yui-kit__modal-content) {
    width: 760px;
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
  width: 100%;
}

.modal-history-action__information-title {
  color: var(--text-blue);
}

.modal-history-action__information {
  display: grid;
  grid-auto-flow: column;
  justify-content: start;
  gap: 15px;

  & span {
    font-size: 18px;
  }
}

tr.table-yui-kit__tr {
  & th.table-yui-kit__th {
    padding-block: 10px;
  }
  & td.table-yui-kit__td {
    text-align: left;
  }
}

tbody tr.table-yui-kit__tr:first-child {
  & td.table-yui-kit__td {
    padding-block: 11px;
  }
}

:deep(.table-yui-kit__td p) {
  margin: 0;
}
</style>
