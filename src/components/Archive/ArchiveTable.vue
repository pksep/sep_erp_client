<template>
  <div
    :data-testid="`${props.dataTestid}`"
    :class="`archive-table archive-table__${props.data.type}`"
  >
    <div
      class="archive-table__data-items"
      :data-testid="`${props.dataTestid}-Count`"
    >
      <span> Кол-во: </span>
      <span class="data-items__count">
        {{ state.count }}
      </span>
    </div>
    <UniTable
      :data="{
        ...state,
        type: props.data.type,
        placeholder: props.data.placeholder
      }"
      translation-prefix="archiveTable"
      @unmount-click="openModal"
      @unmount-scroll="unmountScroll"
      @unmount-search="unmountSearch"
      class="archive-table__table"
    />
    <Teleport to="body">
      <template v-if="props.data.type === ActionEntityTypes.detal">
        <ModalDetal
          :open="state.open"
          :id="state.parameter"
          @unmount="closeModal"
        />
      </template>
      <template v-if="props.data.type === ActionEntityTypes.product">
        <ModalProduct
          :open="state.open"
          :id="state.parameter"
          @unmount="closeModal"
        />
      </template>
      <template v-if="props.data.type === ActionEntityTypes.cbed">
        <ModalCbed
          :open="state.open"
          :id="state.parameter"
          @unmount="closeModal"
        />
      </template>
      <template v-if="props.data.type === ActionEntityTypes.material">
        <ModalMaterialInformation
          :open="state.open"
          :id="state.parameter"
          @unmount-close="closeModal"
        />
      </template>
      <template v-if="props.data.type === ActionEntityTypes.equipment">
        <ModalEquipmentInformation
          :open="state.open"
          :id="state.parameter"
          @unmount-close="closeModal"
        />
      </template>
      <template v-if="props.data.type === ActionEntityTypes.inventary">
        <ModalInventaryInformation
          :open="state.open"
          :id="state.parameter"
          @unmount-close="closeModal"
        />
      </template>
      <template v-if="props.data.type === ActionEntityTypes.document">
        <ModalOpenFile
          :open="state.open"
          :parametrs="state.parameter"
          @unmount-close="closeModal"
        />
      </template>
    </Teleport>
  </div>
</template>

<script setup lang="ts" generic="T">
import { onUnmounted, watch, onMounted } from 'vue';
import { useArchiveTable } from './extenstions/use-archive-folder';

import ModalDetal from '@/components/BaseDetal/ModalDetal.vue';
import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';
import ModalCbed from '@/components/CbEd/ModalCbed.vue';
import type {
  IArchiveTableProps,
  IArchiveTableEmits
} from './interfaces/interfaces';
import { ActionEntityTypes } from '@sep-erp-server/zod-shared';
import ModalMaterialInformation from '@/components/Materials/ModalMaterialInformation.vue';
import ModalEquipmentInformation from '@/components/Equipment/ModalInformation.vue';
import ModalInventaryInformation from '@/components/Inventary/ModalInformation.vue';
import ModalOpenFile from '@/components/FileBase/ModalOpenFile.vue';
import UniTable from '@/UI/UniTable.vue';

const props = withDefaults(defineProps<IArchiveTableProps<T>>(), {
  dataTestid: `TableArchive`
});

const { state, openModal, closeModal, processTableData } = useArchiveTable();

const emits = defineEmits<IArchiveTableEmits>();

const clearState = (): void => {
  state.parameter = null;
  state.body = null;
  state.header = null;
};

const unmountScroll = (event: Event): void => {
  emits('unmount-scroll', event);
};

const unmountSearch = (str: string): void => {
  emits('unmount-search', str);
};

watch(
  () => props.data,
  () => {
    clearState();
    processTableData(props.data);
  }
);

onUnmounted(() => {
  clearState();
});

onMounted(() => {
  clearState();
  processTableData(props.data);
});
</script>

<style scoped>
.archive-table__data-items {
  display: flex;
  background-color: var(--white);
  margin-bottom: 10px;
  border-radius: 5px;
  padding: 10px 15px;
  gap: 10px;

  & .data-items__count {
    color: black;
  }

  & span {
    color: var(--text-grey);
    font-size: 16px;
  }
}

:deep(.uni-table__wrapper) {
  padding: 15px;
  padding-right: 6px;
  border-radius: 5px;
  display: grid;
  align-content: start;
  justify-items: center;
  height: calc(100vh - 209px);
  gap: 15px;
  color: var(--text-black);
  background-color: var(--white);
}

:deep(.uni-table__table) {
  width: calc(100vw - 547px);
}

h3.archive-table__title {
  font-size: 16px;
  color: var(--text-blue);
  font-weight: bold;
  margin: 0;
}

:deep(.uni-table__th.table-th) {
  line-height: 100%;
  --th-vertical-padding: 26px;
  --th-horizontal-padding: 8px;
}
</style>
