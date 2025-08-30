<template>
  <div :data-testid="`${props.dataTestid}`" class="archive-table">
    <div
      class="archive-table__data-items"
      :data-testid="`${props.dataTestid}-Count`"
    >
      <span> Кол-во: </span>
      <span>
        {{ state.count }}
      </span>
    </div>
    <div
      class="archive-table__wrapper"
      :data-testid="`${props.dataTestid}-Wrapper`"
    >
      <h3>{{ $tt(`archiveTable.title.${props.data.type}`) }}</h3>
      <YTable
        class="archive-table__table"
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
            :search-string="props.search?.string"
            show-history
            @unmount="unmountSearch"
          />
        </template>

        <template #body>
          <YTableRow
            v-for="item in state.body"
            :key="item.id"
            class="archive-table__row"
            :data-testid="`${props.dataTestid}-TableRow-${item.id}`"
            @click.stop="openModal(item.id as number)"
          >
            <template v-for="entity of state.header" :key="entity.label">
              <YTableTd
                class="archive-table__td"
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
import { onUnmounted } from 'vue';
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

const props = withDefaults(defineProps<IArchiveTableProps<T>>(), {
  dataTestid: `TableArchive`
});

const { state, openModal, closeModal } = useArchiveTable(props.data);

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

onUnmounted(() => {
  clearState();
});
</script>

<style scoped>
.archive-table__wrapper {
  padding: 15px 6px 15px 15px;
  border-radius: 5px;
  color: #181818;
  background-color: white;
  align-self: flex-start;
}

.archive-table__table {
  height: var(--archive-table-height, 80vh);
}

.archive-table__th {
  --th-vertical-padding: 25.5px;
  --th-horizontal-padding: 0px;
}

:deep(.archive-table__th.table-th) {
  line-height: 100%;
}

.archive-table__th:first-child {
  --th-horizontal-padding: 0px;
  --th-vertical-padding: 0px;
}

.archive-table__cell {
  word-wrap: break-word;
}

.archive-table__cell:first-child {
  width: 28px;
  min-width: 28px;
}

.archive-table__cell:nth-child(2) {
  min-width: 200px;
  width: 30%;
}

.archive-table__cell:nth-child(3) {
  min-width: 150px;
  width: 20%;
}

.archive-table__cell:nth-child(4) {
  min-width: 160px;
  width: 20%;
}

.archive-table__cell:nth-child(5) {
  min-width: 150px;
  width: 30%;
}

.archive-table__row {
  min-height: 40px;
}

.archive-table__td:first-child {
  --td-vertical-padding: 0px;
  --td-horizontal-padding: 0px;
}

.archive-table__popover {
  margin: 0 6px;
}

:deep(.tooltip-yui-kit__hint_top-left) {
  transform: translate(-7.5%);
}
</style>
