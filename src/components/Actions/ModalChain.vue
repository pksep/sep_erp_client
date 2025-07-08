<template>
  <YModal
    :open="state.openModal"
    @close="closeModal"
    class="modal-chain"
    :data-testid="props.dataTestid"
  >
    <ModalLoader v-if="state.loader" data-testid="ModalDetal-Loader" />
    <section
      class="short-information"
      :data-testid="`${props.dataTestid}-SectionInformation`"
      v-else-if="!isEmptyF(state.selectedAction)"
    >
      <h3
        class="short-information__headings"
        :data-testid="`${props.dataTestid}-SectionInformation-Heading`"
      >
        Цепочка событий
      </h3>

      <div class="modal-history-action__information">
        <span class="modal-chain-action__information-title">
          Автор события:
        </span>
        {{ state.selectedAction?.user?.login }}
      </div>
      <div class="modal-history-action__information">
        <span class="modal-chain-action__information-title">
          Дата создания:
        </span>
        {{ dateToFormat(state.selectedAction?.createdAt) }}
      </div>

      <VueFlow
        :nodes="nodes"
        :edges="edges"
        :node-types="nodeTypes"
        class="interaction-flow"
        fit-view-on-init
      />
    </section>
  </YModal>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /addorder/false/false/0 Создать заказ
 * [DiscoveryConditions]:
 * Кликнул на "Выбрать" выбрал изделие и далее дважды кликнул на ячейку с типом "Д" в столбце "Наименование СБ или детали"
 */

import { isEmpty, random } from 'lodash';
import { markRaw, onMounted, reactive, ref, watch } from 'vue';
import { VueFlow } from '@vue-flow/core';
import ModalLoader from '@/UI/ModalLoader.vue';
import { useActionsStore } from '@/stores/actions';
import { IModalChainProps } from './interfaces/interfaces';
import BlockNumberNode from './BlockNumberNode.vue';
import { dateToFormat } from '@sep-erp-server/zod-shared';

const actionStore = useActionsStore();

const emits = defineEmits(['unmount']);
const props = withDefaults(defineProps<IModalChainProps>(), {});

const state = reactive({
  inputs: '',
  itemFiles: null,
  showProviders: false,
  openModal: false,
  keyProvidersModal: random(1, 999),
  keyWhenModalGenerateFileOpen: random(1, 999),
  mat_zag: null,
  getAccessoryFields: null,
  generateTime: null,

  show_node_modal: false,
  key_node_modal: random(1, 999),

  techProcessIsShow: false,
  techProcessKey: random(10, 999),
  techProcess: null,
  loader: false,
  materialList: [],
  listDetal: [],
  listCbed: [],

  d3_key: null,

  selectedAction: null
});

const nodes = ref([]);
const edges = ref([]);
const nodeTypes = {
  blockNumber: markRaw(BlockNumberNode)
};

watch(
  () => props.open,
  async () => {
    state.openModal = props.open;
    if (props.open) await setActualData();
  }
);

const isEmptyF = entity => {
  return isEmpty(entity);
};

const closeModal = (): void => {
  state.openModal = false;
  setTimeout(() => emits('unmount'), 10);
};

const setActualData = async (): Promise<void> => {
  if (!props.actionId) closeModal();

  state.loader = true;
  state.selectedAction = await actionStore.fetchActionWithChilds(
    props.actionId
  );

  nodes.value = [];
  edges.value = [];

  nodes.value.push({
    id: `${props.actionId}`,
    type: 'blockNumber',
    data: {
      label: `${state.selectedAction?.parsedActionsText?.join(', \n')}`,
      createdAt: state.selectedAction?.createdAt
    },
    position: { x: 0, y: 0 }
  });

  calculateTreeLayout(state.selectedAction, 0, -250, 250);

  state.loader = false;
};

const calculateTreeLayout = (
  parentAction: any,
  level: number,
  minX: number,
  maxX: number
): void => {
  if (!parentAction?.child_actions?.length) return;

  const childCount = parentAction.child_actions.length;
  const step = (maxX - minX) / (childCount + 1);

  parentAction.child_actions.forEach((childAction, index) => {
    const x = minX + step * (index + 1);
    const y = (level + 1) * 100;

    nodes.value.push({
      id: `${childAction.id}`,
      type: 'blockNumber',
      data: {
        label: `${childAction?.parsedActionsText?.join(', \n')}`,
        createdAt: state.selectedAction?.createdAt
      },
      position: { x, y }
    });

    edges.value.push({
      id: `${parentAction?.id}-${childAction.id}`,
      source: `${parentAction?.id}`,
      target: `${childAction.id}`
    });

    const childWidth = (maxX - minX) * 0.7;
    const childMinX = x - childWidth / 2;
    const childMaxX = x + childWidth / 2;

    calculateTreeLayout(
      childAction,
      level + 1,
      Math.max(minX, childMinX),
      Math.min(maxX, childMaxX)
    );
  });
};

onMounted(async () => {
  if (!props.actionId) {
    return (state.openModal = false);
  }
  if (!props.open) {
    state.openModal = true;
  }

  await setActualData();
});
</script>

<style scoped>
@import url('@/assets/style/short-information.css');
@import url('https://cdn.jsdelivr.net/npm/@vue-flow/core@1.45.0/dist/style.css');
@import url('https://cdn.jsdelivr.net/npm/@vue-flow/core@1.45.0/dist/theme-default.css');
@import url('https://cdn.jsdelivr.net/npm/@vue-flow/controls@latest/dist/style.css');
@import url('https://cdn.jsdelivr.net/npm/@vue-flow/minimap@latest/dist/style.css');
@import url('https://cdn.jsdelivr.net/npm/@vue-flow/node-resizer@latest/dist/style.css');

.short-information__characteristic_har:not(:last-child) {
  border-bottom: 0.5px solid var(--grey3);
}

.interaction-flow {
  height: 600px;
  width: 100%;
  background-color: #f8f8f8;
}

/* :deep(.vue-flow__node) {
  width: auto !important;
  height: auto !important;
  max-width: 100px;
  font-size: 8px !important;
  padding: 2px !important;
}

:deep(.vue-flow__edge-text) {
  font-size: 6px !important;
}

.short-information__characteristic-title {
  display: grid;
  align-content: center;
  height: 100%;
}

.short-information__characteristic-items {
  word-break: break-all;
  padding: 8px 11.5px;
} */

.modal-chain {
  width: 1124px;
  height: 100%;
  overflow-y: scroll;
}

.short-information__characteristic-table {
  padding: 8px 20px;
}

.modal-chain-action__information-title {
  color: var(--text-blue);
}
</style>
