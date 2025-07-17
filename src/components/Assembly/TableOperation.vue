<template>
  <YTable
    @unmount-scroll="callPagination"
    :data-testid="props.dataTestid"
    class="assembly-table-operation"
  >
    <template #head>
      <YHeadTableRow :data-testid="`${props.dataTestid}-TableRow`">
        <YTableTh
          :data-testid="`${props.dataTestid}-TableHeader-Checkbox`"
          class="table-operation__th-checkbox"
          rowspan="2"
        >
          <YCheckbox
            size="small"
            :data-testid="`${props.dataTestid}-TableHeader-CheckboxSelectAll`"
          />
          <!--
          @change="checkAll"
          :modelValue="
            state.checkDeficits.size === state.allCbed.length &&
            state.checkDeficits.size !== 0
          "
          -->
        </YTableTh>
        <template v-for="item of operationTable.header" :key="item.label">
          <YTableTh
            :colspan="item.colspan || 1"
            :rowspan="item.rowspan || 2"
            :class="`table-operation__th-${item.label}`"
            :data-testid="`${props.dataTestid}-TableHeader-${toPascalCase(item.label)}`"
          >
            <template v-if="item.label.startsWith('popover')"></template>
            <template v-else>
              {{ $tt(`tableOperation.${item.label}`) }}
            </template>
          </YTableTh>
        </template>
      </YHeadTableRow>
      <YHeadTableRow :data-testid="`${props.dataTestid}-TableRow2`">
        <template v-for="item of operationTable.subHeader" :key="item.label">
          <YTableTh
            :data-testid="`${props.dataTestid}-TableHeader2-${toPascalCase(item.label)}`"
          >
            <YTooltip
              v-if="item.tooltip?.label"
              :position="item.tooltip?.position"
              :hint="$tt(`tableOperation.${item.tooltip.label}`)"
              :data-testid="`${props.dataTestid}-TableHeader2-${toPascalCase(item.label)}Tooltip`"
            >
              {{ $tt(`tableOperation.${item.label}`) }}
            </YTooltip>
            <template v-else>
              {{ $tt(`tableOperation.${item.label}`) }}
            </template>
          </YTableTh>
        </template>
      </YHeadTableRow>
      <YHeadTableRow>
        <YTableTh class="search" colspan="21">
          <YSearch
            :placeholder="$tt('tableOperation.placeholder')"
            v-model="state.searchString"
            show-history
            @enter="handleSearch"
          />
        </YTableTh>
      </YHeadTableRow>
    </template>
    <template #body>
      <YTableRow
        v-for="assemble of state.assemblyOperationBodyItems"
        :key="assemble.number"
        :data-testid="`${props.dataTestid}-TableBody-TableRow${assemble.id}`"
      >
        <!-- @mousedown="getCheck(assemble)" -->
        <YTableTd> <YCheckbox /> </YTableTd>
        <!--
        <YTableTd @click="openPopover(assemble.id, 1)" @click.stop>
          <YPopover
            :data-testid="`${props.dataTestid}-Popover1-${assemble.id}`"
            :is-show="state.openPopover1[mark.id]"
            @close="() => (state.openPopover1[mark.id] = false)"
            :options="[
              {
                value: 'Заказы',
                function: () => returnShipmentsDateModal(assemble.id)
              }
            ]"
          />
        </YTableTd>
                        -->
        <YTableTd />
        <YTableTd class="center"> {{ assemble.number }} </YTableTd>
        <YTableTd>
          <YButton type="ghost">
            <YIcon name="fileText" />
          </YButton>
        </YTableTd>
        <YTableTd class="center">
          <TableImage :ava-path="assemble.image" :ava-alt="assemble.name" />
        </YTableTd>
        <YTableTd> {{ assemble.articl }} </YTableTd>
        <YTableTd>
          {{ assemble.name }}
          <AlertTriangle
            v-if="assemble.attention"
            :description="assemble.description"
          />
          <DiscontinuedIcon v-if="assemble.discontinued" />
        </YTableTd>
        <YTableTd class="center"> {{ assemble.count }} </YTableTd>
        <YTableTd class="center"> {{ assemble.dateByUrgency }} </YTableTd>
        <YTableTd class="center"> {{ assemble.datePlanOrdered }} </YTableTd>
        <YTableTd class="center"> {{ assemble.operations }} </YTableTd>
        <YTableTd class="center"> {{ assemble.status }} </YTableTd>
        <YTableTd class="center"> {{ assemble.maked }} </YTableTd>
        <YTableTd class="center"> {{ assemble.remainder }} </YTableTd>
        <YTableTd class="center"> {{ assemble.preTime }} </YTableTd>
        <YTableTd class="center"> {{ assemble.auxTime }} </YTableTd>
        <YTableTd class="center"> {{ assemble.mainTime }} </YTableTd>
        <YTableTd />
        <!--
        <YTableTd @click="openPopover(assemble.id, 2)" @click.stop>
          <YPopover
            :data-testid="`${props.dataTestid}-Popover2-${assemble.id}`"
            :is-show="state.openPopover2[assemble.id]"
            @close="() => (state.openPopover2[assemble.id] = false)"
            :options="[
              {
                value: 'Примечание',
                function: () => openDescription(assemble.description)
              }
            ]"
          />
        </YTableTd>
                    -->

        <YTableTd class="center"> {{ assemble.dateExuction }} </YTableTd>
        <YTableTd class="center"> {{ assemble.countOfComplete }} </YTableTd>
        <YTableTd class="center"> {{ assemble.executor }} </YTableTd>
      </YTableRow>
    </template>
  </YTable>
  <Teleport to="body">
    <ModalOpenFile
      :parametrs="state.itemFiles"
      v-if="state.itemFiles.length"
      @unmount="state.itemFiles = []"
      :data-testid="`TableOperation-ModalOpenFile${state.keyWhenModalGenerateFileOpen}`"
    />
    <ModalDescription
      :open="state.showDescription"
      @unmount-close="state.showDescription = false"
      :parametrs="state.description"
      :data-testid="`TableOperation-ModalDescription-${state.description}`"
    />

    <ModalMark
      v-if="state.selectMarkId"
      :key="state.markUpdateKey"
      :update="true"
      :max-by-complect="state.maxByComplect"
      :mark-id="state.selectMarkId"
      @unmount="unmountMarksUpdate"
      :data-testid="`TableOperation-ModalMark-Update${state.selectMarkId}`"
    />

    <ModalMark
      v-if="state.assembleId"
      :operation-id="state.operationId"
      :key="state.markKey"
      :t-operation-id="state.assembleTOId"
      :id="state.assembleId"
      :max-by-complect="state.maxByComplect"
      :type-izd="ProductionOperationType.assembly"
      @unmount="unmountMarks"
      :data-testid="`TableOperation-ModalMark-Create${state.assembleId}`"
    />

    <ModalShipmentsToIzed
      v-if="state.shipmentKey"
      :key="state.shipmentKey"
      :id="state.idForSchipment"
      :type="state.typeForShipment"
      :data-testid="`TableOperation-ModalShipmentsToIzed${state.idForSchipment}`"
    />
    <ModalProduct
      :id="state.parametrsObj"
      v-if="state.showProduct"
      @unmount="state.showProduct = false"
      :data-testid="`TableOperation-ModalProduct${state.parametrsObj}`"
    />
    <ModalCbed
      :id="state.parametrsObj"
      @unmount="state.showCbed = false"
      v-if="state.showCbed"
      :data-testid="`TableOperation-ModalCbed${state.parametrsObj}`"
    />
    <ModalOperationPath
      :open="state.isShowAssembleOperation"
      :assemble-id="state.assembleProps?.id"
      :data-testid="`TableOperation-ModalOperationPath${state.assembleProps?.id}`"
      @unmount-save="unmount_operation_path"
      @unmount-close="unmountCloseModal"
    />

    <Loader v-if="state.loader" data-testid="TableOperation-Loader" />
  </Teleport>
</template>

<script setup lang="ts">
import { random } from 'lodash';
import { handleScroll } from '@/utils/pagination';
import { showMessage, toPascalCase } from '@/utils/';
import { onBeforeMount, reactive, computed, watch } from 'vue';
import { useRouter } from 'vue-router';
import { useAssembleStore } from '@/stores/assemble';
import { useAuthStore } from '@/stores/auth';
import { useUsersStore } from '@/stores/users';
import { useOperationTable } from './extenstions/use-operation-table';
import {
  EntityTypes,
  ModelMarks,
  ProductionOperationType,
  AssembleStatus,
  moreMinusNum
} from '@sep-erp-server/zod-shared';
import ModalOpenFile from '@/components/FileBase/ModalOpenFile';

import TableImage from '@/UI/TableImage.vue';
import DiscontinuedIcon from '@/UI/DiscontinuedIcon.vue';
import AlertTriangle from '@/UI/AlertTriangle.vue';

import ModalMark from '@/components/Sclad/ModalMark.vue';
import ModalCbed from '@/components/CbEd/ModalCbed.vue';
import ModalDescription from '@/UI/ModalDescription.vue';
import ModalShipmentsToIzed from '@/components/Sclad/ModalShipmentsToIzed.vue';
import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';
import ModalOperationPath from '@/components/Assembly/ModalOperationPath.vue';

import type { ITableOperationProps } from '@/components/Assembly/interfaces/interfaces';

const usersStore = useUsersStore();
const router = useRouter();
const authStore = useAuthStore();
const assembleStore = useAssembleStore();

const { assemblyTableOperationBodyItem, operationTable } = useOperationTable();

const emit = defineEmits(['unmount_clear_filters']);
const props = withDefaults(defineProps<ITableOperationProps>(), {
  parentData: () => ({
    parentType: null,
    isAssembly: false,
    parentId: null
  }),
  dataTestid: 'TableOperation-BodyContainer',
  selectStatusOperation: () => AssembleStatus.all
});

const state = reactive({
  selectMarkId: null,
  markUpdateKey: null,
  loader: true,
  maxByComplect: null,
  operationId: null,
  assembleId: null,
  assembleTOId: null,
  itemFiles: [],
  keyWhenModalGenerateFileOpen: random(1, 999),
  description: '',
  showProduct: false,
  showCbed: false,
  showDescription: false,

  markKey: random(1, 999),
  shipmentKey: null,

  showNormTime: false,

  idForSchipment: null,
  typeForShipment: null,
  selectStatusOperationFromProps: AssembleStatus.all,
  isScrolling: false,
  currentPage: 0,
  parentDataFromProps: {
    parentType: null,
    parentId: null
  },
  cbedIds: [],
  shipmentId: null,
  productIds: [],
  searchString: '',

  assemblyWorkings: [],
  assemblySet: null,

  modalCbedKey: null,
  modalProductKey: null,
  parametrsObj: null,

  assembleProps: null,
  isShowAssembleOperation: false,

  assemblyOperationBodyItems: [],
  getAssembles: computed(() => assembleStore.getAssembles),
  getAssemblesCount: computed(() => assembleStore.getAssemblesCount),
  getUsers: computed(() => usersStore.getUsers),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('baseBuyer', 'changeEverything')
  )
});

watch(
  () => props.parentData,
  async newVal => {
    state.loader = true;
    state.cbedIds = [];
    state.shipmentId = null;
    state.productIds = [];
    assembleStore.clearAssemble();
    clearPaginationData();
    state.parentDataFromProps = newVal;
    await initialAssembleTypeOperation();
    state.loader = false;
  }
);

watch(
  () => props.selectStatusOperation,
  async newVal => {
    assembleStore.clearAssemble();
    state.selectStatusOperationFromProps = newVal;
    state.currentPage = 0;
    state.searchString = '';
    await initialAssembleTypeOperation();
  }
);

/*
const tdRowspan = (ass): number =>
  ass?.current?.marks?.length ? ass?.current?.marks?.length + 2 : 1;
  */

const unmount_operation_path = async assemble => {
  if (assemble?.id) {
    assembleStore.updateProcessAssemble(assemble);
  }
};

const unmountMarksUpdate = (res): void => {
  if (res?.id) {
    assembleStore.updateOneAssembleMark(res);
  }
};

const unmountCloseModal = (): void => {
  state.isShowAssembleOperation = false;
};

const unmountMarks = (res): void | boolean => {
  if (res === 'closed') return false;
  if (res) {
    assembleStore.addMarksForAssembly(res);
  }
};

const setObject = ass => {
  state.assemblySet = ass;
};

const handleSearch = async str => {
  state.loader = true;
  emit('unmount_clear_filters');
  assembleStore.clearAssemble();
  clearPaginationData();
  state.searchString = str;
  await initialAssembleTypeOperation();
  state.loader = false;
};

const openObject = (cbed, type) => {
  if (!cbed || !cbed.id) return showMessage('', 'Нет детали!', 'w');

  state.parametrsObj = cbed.id;
  if (type === 'cbed') {
    state.showCbed = true;
  } else {
    state.showProduct = true;
  }
};

const openDescription = (description: string) => {
  state.showDescription = true;
  state.description = description;
};

const returnShipmentsDateModal = ass => {
  if (!ass?.entity?.id) return showMessage('', 'Ошибка', 'e');

  state.shipmentKey = random(1, 999);

  state.typeForShipment =
    ass.type_izd === 'cbed' ? EntityTypes.cbed : EntityTypes.product;
  state.idForSchipment = ass.entity.id;
};

const addMark = (ass): void => {
  if (props.isAssembly && ass.current.idx === 1)
    return showMessage(
      '',
      'Вы не можете обновить вручную данную операцию',
      'w'
    );

  const createdCount = ass.current.marks.reduce((prev, current) => {
    prev += moreMinusNum(current.kol - current.quantity_shipped);
  }, 0);

  if (createdCount >= ass.maxCreateByComplect)
    return showMessage('', 'Вы не можете добавить отметки о выполнении', 'w');

  state.operationId = ass.current.id;
  state.maxByComplect = ass.maxCreateByComplect;
  state.assembleId = ass.id;
  state.markKey = random(1, 999);
};

const updateMark = (ass, mark: ModelMarks): void => {
  if (props.isAssembly && ass.current.idx === 1)
    return showMessage(
      '',
      'Вы не можете обновить вручную данную операцию',
      'w'
    );

  state.operationId = ass.current.id;
  state.maxByComplect = ass.maxCreateByComplect;
  state.selectMarkId = mark.id;
  state.markUpdateKey = random(1, 999);
};

const openOperationPath = assemble => {
  if (!assemble?.tech_process?.operations)
    return showMessage('', 'Нет Технологической операции! ', 'w');

  state.assembleProps = assemble;
  state.isShowAssembleOperation = true;
};

const clearAllAssembly = async (data?: {
  cbedIds?: number[];
  productIds?: number[];
  shipmentId?: number;
}) => {
  assembleStore.clearAssemble();
  state.loader = true;
  state.parentDataFromProps = {
    parentType: null,
    parentId: null
  };
  state.shipmentId = data?.shipmentId ? data.shipmentId : null;
  state.productIds = data?.productIds?.length ? data.productIds : [];
  state.cbedIds = data?.cbedIds?.length ? data.cbedIds : [];
  clearPaginationData();
  await initialAssembleTypeOperation();
  state.loader = false;
};

const changeNormTime = parametr => {
  state.showNormTime = parametr;
};

const changeCss = parametr => {
  state.css.tbody_header = parametr;
};

const updateAssemblyItems = (): any => {
  const existingIds = new Set();
  if (state.currentPage !== 0) {
    for (const item of state.assemblyOperationBodyItems) {
      existingIds.add(item.id);
    }
  }

  const newItems = [];
  for (const assembly of state.getAssembles) {
    const newItem = assemblyTableOperationBodyItem(assembly, state.getUsers);

    if (!existingIds.has(newItem.id)) {
      newItems.push(newItem);
      existingIds.add(newItem.id);
    }
  }

  const updatedList =
    state.currentPage === 0
      ? newItems
      : state.assemblyOperationBodyItems.concat(newItems);

  for (let i = 0; i < updatedList.length; i++) {
    updatedList[i].number = i + 1;
  }

  return updatedList;
};

const initialAssembleTypeOperation = async () => {
  state.loader = true;
  await assembleStore.fetchAllAssembleTypeOperationPagination({
    page: state.currentPage,
    parentData: state.parentDataFromProps,
    cbedIds: state.cbedIds,
    shipmentId: state.shipmentId,
    productIds: state.productIds,
    searchString: state.searchString,
    operationId: Number(props.operationId),
    status: state.selectStatusOperationFromProps
  });

  state.assemblyOperationBodyItems = updateAssemblyItems();

  state.loader = false;
};

const clearPaginationData = () => {
  state.selectStatusOperationFromProps = AssembleStatus.all;
  state.currentPage = 0;
  state.searchString = '';
};

const paginationFetch = async () => {
  state.loader = true;
  state.currentPage += 1;
  await initialAssembleTypeOperation();
  state.loader = false;
};

const callPagination = event => {
  handleScroll({
    event,
    fetchFunction: paginationFetch,
    itemsCount: state.getAssemblesCount,
    itemsLength: state.getAssembles.length,
    state: state,
    scrollElement: '.scroll-table'
  });
};

onBeforeMount(async () => {
  if (!props.operationId) return router.back();
  state.loader = true;
  clearPaginationData();
  await usersStore.getAllUsers({
    light: true,
    checkedCache: false,
    includeRole: false
  });
  await initialAssembleTypeOperation();
  state.loader = false;
});

defineExpose({
  clearAllAssembly,
  changeNormTime
});
</script>

<style scoped>
.assembly-table-operation {
  height: calc(100vh - 358px);
  overflow: hidden;
  & th {
    line-height: 100%;
  }
  & th.table-operation__th-checkbox {
    width: 50px;
  }
  & th.table-operation__th-popover1,
  & th.table-operation__th-popover2 {
    width: 28px;
  }
  & th.table-operation__th-number {
    width: 68px;
  }
  & th.table-operation__th-createMark {
    width: 80px;
  }
  & th.table-operation__th-image,
  th.table-operation__th-articl {
    width: 140px;
  }
  & th.table-operation__th-name {
    width: 300px;
  }
  & th.table-operation__th-count,
  th.table-operation__th-datePlanOrdered,
  th.table-operation__th-dateByUrgency,
  th.table-operation__th-operation,
  th.table-operation__th-status,
  th.table-operation__th-maked,
  th.table-operation__th-remainder {
    width: 100px;
  }
  th.table-operation__th-timeNorm {
    width: 210px;
  }
  th.table-operation__th-marks {
    width: 350px;
  }
}
</style>
