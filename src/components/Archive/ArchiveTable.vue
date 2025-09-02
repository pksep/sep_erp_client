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
    <div
      class="archive-table__wrapper"
      :data-testid="`${props.dataTestid}-Wrapper`"
    >
      <YTable
        :class="`archive-table__table ${props.data.type}`"
        ref="tableRef"
        :data-testid="`${props.dataTestid}-Table`"
        @unmount-scroll="unmountScroll"
      >
        <template #head>
          <YHeadTableRow
            class="archive-table__head-row"
            :data-testid="`${props.dataTestid}-TableRow`"
          >
            <template v-for="item of state.header" :key="item.label">
              <YTableTh
                :class="`archive-table__th archive-table__${item.label}`"
                :data-testid="`${props.dataTestid}-TableHead-${toPascalCase(item.label)}`"
              >
                {{ $tt(`archiveTable.${item.label}`) }}
              </YTableTh>
            </template>
          </YHeadTableRow>
        </template>
        <template #search>
          <YSearch
            class="large-table__search"
            v-model="state.searchString"
            :placeholder="props.data.placeholder"
            show-history
            @enter="unmountSearch"
          />
        </template>

        <template #body>
          <YTableRow
            v-for="item in state.body"
            :key="item.id"
            class="archive-table__row"
            :data-testid="`${props.dataTestid}-TableRow-${item.id}`"
            @click.stop="
              props.data.type !== ActionEntityTypes.document
                ? openModal(item.id as number)
                : null
            "
          >
            <template v-for="entity of state.header" :key="entity.label">
              <YTableTd
                :class="`archive-table__td archive-table__${entity.label}`"
                :data-testid="`${props.dataTestid}-TableCell-${entity.label}`"
              >
                {{ item[entity.label] }}
              </YTableTd>
            </template>
          </YTableRow>
        </template>
      </YTable>
    </div>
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
          @unmount="closeModal"
        />
      </template>
    </Teleport>
  </div>
</template>

<script setup lang="ts" generic="T">
import { onUnmounted, watch, onMounted } from 'vue';
import { useArchiveTable } from './extenstions/use-archive-folder';
import { toPascalCase } from '@/utils';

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
import { useTemplateRef } from 'vue';

const props = withDefaults(defineProps<IArchiveTableProps<T>>(), {
  dataTestid: `TableArchive`
});

const { state, openModal, closeModal, processTableData } = useArchiveTable();

const tableRef = useTemplateRef('tableRef');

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

defineExpose({
  table: tableRef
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

.archive-table__wrapper {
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

.archive-table__table {
  width: calc(100vw - 636px);
}

h3.archive-table__title {
  font-size: 16px;
  color: var(--text-blue);
  font-weight: bold;
  margin: 0;
}

:deep(.archive-table__th.table-th) {
  line-height: 100%;
  --th-vertical-padding: 26px;
  --th-horizontal-padding: 8px;
}
</style>
