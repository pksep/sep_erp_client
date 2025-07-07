<template>
  <YModal
    :open="state.openModal"
    @close="closeModal"
    class="short-information__modal"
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

      <VueFlow
        :nodes="nodes"
        :edges="edges"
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
import { onMounted, reactive, ref, watch } from 'vue';
import { VueFlow } from '@vue-flow/core';
import ModalLoader from '@/UI/ModalLoader.vue';
import { useActionsStore } from '@/stores/actions';
import { IModalChainProps } from './interfaces/interfaces';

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

const nodes = ref([
  //   {
  //     id: '1',
  //     type: 'input',
  //     data: { label: 'Node 1' },
  //     position: { x: 250, y: 5 }
  //   },
  //   {
  //     id: '2',
  //     data: { label: 'Node 2' },
  //     position: { x: 100, y: 100 }
  //   },
  //   {
  //     id: '3',
  //     data: { label: 'Node 3' },
  //     position: { x: 400, y: 100 }
  //   },
  //   {
  //     id: '4',
  //     data: { label: 'Node 4' },
  //     position: { x: 400, y: 200 }
  //   }
]);

const edges = ref([
  //   { id: 'e1-2', source: '1', target: '2' },
  //   { id: 'e1-3', source: '1', target: '3' },
  //   { id: 'e3-4', source: '3', target: '4' }
]);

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

  // Очищаем предыдущие узлы и связи
  nodes.value = [];
  edges.value = [];

  nodes.value.push({
    id: `${props.actionId}`,
    type: 'input',
    data: { label: state.selectedAction?.parsedActionsText?.join(', \n') },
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
) => {
  if (!parentAction?.child_actions?.length) return;

  const childCount = parentAction.child_actions.length;
  const step = (maxX - minX) / (childCount + 1);

  parentAction.child_actions.forEach((childAction, index) => {
    const x = minX + step * (index + 1);
    const y = (level + 1) * 100;

    nodes.value.push({
      id: `${childAction.id}`,
      data: { label: childAction?.parsedActionsText?.join(', \n') },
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

// const setActualData = async (): Promise<void> => {
//   if (!props.actionId) closeModal();

//   state.loader = true;
//   state.selectedAction = await actionStore.fetchActionWithChilds(
//     props.actionId
//   );

//   nodes.value = [
//     {
//       id: `${props.actionId}`,
//       type: 'input',
//       data: { label: state.selectedAction?.parsedActionsText?.join(', \n') },
//       position: { x: 0, y: 0 }
//     }
//   ];

//   calculateFlows(state.selectedAction, 1, 110);

//   state.loader = false;
// };

// const calculateFlows = (relativeAction, level: number, xValue: number) => {
//   relativeAction?.child_actions.forEach((childAction, index) => {
//     nodes.value = nodes.value.concat([
//       {
//         id: `${childAction.id}`,
//         type: 'input',
//         data: { label: childAction?.parsedActionsText?.join(', \n') },
//         position: { x: (xValue + 30) * index, y: level * 70 }
//       }
//     ]);

//     edges.value = edges.value.concat([
//       {
//         id: `${relativeAction?.id}-${childAction?.id}`,
//         source: `${childAction.id}`,
//         target: `${relativeAction?.id}`
//       }
//     ]);

//     calculateFlows(childAction, level + 1, (xValue + 30) * index);
//   });
// };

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

:deep(.vue-flow__node) {
  width: auto !important;
  height: auto !important;
  max-width: 100px;
  font-size: 8px !important;
  padding: 2px !important;
}

:deep(.vue-flow__node-label) {
  font-size: 8px !important;
  line-height: 1.2 !important;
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

/* .interaction-flow {
  height: 600px;
  width: 100%;
  background-color: #f8f8f8;
} */

.short-information__characteristic-items {
  word-break: break-all;
  padding: 8px 11.5px;
}

.short-information__characteristic-table {
  padding: 8px 20px;
}
</style>
