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
  {
    id: '1',
    type: 'input',
    data: { label: 'Node 1' },
    position: { x: 250, y: 5 }
  },
  {
    id: '2',
    data: { label: 'Node 2' },
    position: { x: 100, y: 100 }
  },
  {
    id: '3',
    data: { label: 'Node 3' },
    position: { x: 400, y: 100 }
  },
  {
    id: '4',
    data: { label: 'Node 4' },
    position: { x: 400, y: 200 }
  }
]);

const edges = ref([
  { id: 'e1-2', source: '1', target: '2' },
  { id: 'e1-3', source: '1', target: '3' },
  { id: 'e3-4', source: '3', target: '4' }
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
  state.loader = false;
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

.short-information__characteristic_har:not(:last-child) {
  border-bottom: 0.5px solid var(--grey3);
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
