<template>
  <div class="right-menu-modal">
    <div
      :class="destroyModalLeft"
      @click="destroyModalF('unmount')"
      data-testid="ModalHistoryAction-modal-closeLeft"
    ></div>
    <div
      :class="destroyModalRight"
      data-testid="ModalHistoryAction-modal-closeRight"
    >
      <div :style="hiddens">
        <div>
          <h3 data-testid="ModalHistoryAction-modal-title">
            История изменений
          </h3>
          <p>
            <span
              style="font-weight: bold"
              npo-copy
              data-testid="ModalHistoryAction-modal-objectName"
              >&nbsp;{{ props.name }}</span
            >
          </p>
          <div
            v-if="state.getActions.length"
            class="scroll-table"
            @scroll="callPagination"
          >
            <table>
              <thead>
                <tr>
                  <th data-testid="ModalHistoryAction-table-header-date">
                    Дата
                  </th>
                  <th data-testid="ModalHistoryAction-table-header-user">
                    Пользователь
                  </th>
                  <th data-testid="ModalHistoryAction-table-header-action">
                    Дейстие
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="action in state.getActions"
                  :key="action.id"
                  data-testid="ModalHistoryAction-table-row"
                >
                  <td
                    style="width: 25%"
                    data-testid="ModalHistoryAction-table-cell-date"
                  >
                    {{ parseDateHandle(action.createdAt) }}
                  </td>
                  <td data-testid="ModalHistoryAction-table-cell-user">
                    {{ action?.user?.login }}
                  </td>
                  <td
                    style="width: 50%"
                    v-html="formatForTableHandle(action.action)"
                    data-testid="ModalHistoryAction-table-cell-action"
                  ></td>
                </tr>
              </tbody>
            </table>
          </div>

          <p
            v-else
            style="text-align: center"
            data-testid="ModalHistoryAction-no-actions-message"
          >
            Нет сохраненных действий пользователей.
          </p>

          <MiniLoader
            v-if="state.loader"
            data-testid="ModalHistoryAction-loader"
          />
        </div>
      </div>
    </div>
  </div>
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
import { useModal } from '@/extensions/use-modal';
import { parseDate } from '@sep-erp-server/zod-shared';
import { handleScroll } from '@/utils/pagination';

const actionsStore = useActionsStore();

const emit = defineEmits([]);
const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emit);
const props = withDefaults(
  defineProps<{ type: string; object_id: number; name: string }>(),
  {}
);

const state = reactive({
  loader: false,
  responsible_id: null,
  offset: 0,
  isScrolling: false,
  getActions: computed(() => actionsStore.getActions),
  getActionsCount: computed(() => actionsStore.getActionsCount)
});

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

onMounted(async () => {
  actionsStore.clearAllActions();
  fetchActions();
});
const parseDateHandle = str => {
  return str && parseDate(new Date(str));
};

const formatForTableHandle = actions => {
  return formatForTable(actions);
};
</script>

<style scoped>
.scroll-table {
  user-select: none;
  width: 100%;
  height: 70vh !important;
  overflow-y: scroll;
}
</style>
