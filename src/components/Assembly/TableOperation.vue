<template>
  <YTable
    @unmount-scroll="handlePagination"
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
            :disabled="props.tableBody.length === 0"
            @change="handleCheckAll"
            :modelValue="
              state.checkOperations.size === props.tableBody.length &&
              props.tableBody.length !== 0
            "
          />
        </YTableTh>
        <template v-for="item of props.tableHeader.header" :key="item.label">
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
        <template v-for="item of props.tableHeader.subHeader" :key="item.label">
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
            class="large-table__search"
            v-model="state.searchString"
            show-history
            @enter="handleSearch"
          />
        </YTableTh>
      </YHeadTableRow>
    </template>
    <template #body>
      <template v-for="assemble of props.tableBody" :key="assemble.number">
        <YTableRow
          :data-testid="`${props.dataTestid}-TableBody-TableRow${assemble.id}`"
          @mousedown="handleCheck(assemble)"
        >
          <YTableTd
            :rowspan="assemble.marks?.length ? assemble.marks?.length + 1 : 2"
          >
            <YCheckbox
              size="small"
              :data-testid="`${props.dataTestid}-TableBody-CheckboxSelect`"
              :model-value="state.checkOperations.has(assemble.id)"
              @update:model-value="() => handleCheck(assemble)"
              @mousedown.stop
            />
          </YTableTd>
          <YTableTd
            @click="openPopover(state, 'openPopover', assemble.id)"
            @click.stop
            :rowspan="assemble.marks?.length ? assemble.marks?.length + 1 : 2"
          >
            <YPopover
              :data-testid="`${props.dataTestid}-MainPopover-${assemble.id}`"
              :is-show="state.openPopover[assemble.id]"
              @close="closePopover"
              :options="[
                {
                  value: 'Заказы',
                  function: () => openShipmentsModal(assemble.id)
                }
              ]"
            />
          </YTableTd>
          <YTableTd
            :rowspan="assemble.marks?.length ? assemble.marks?.length + 1 : 2"
            class="center"
          >
            {{ assemble.number }}
          </YTableTd>
          <YTableTd
            class="center"
            :rowspan="assemble.marks?.length ? assemble.marks?.length + 1 : 2"
            @mousedown.stop
            @click.stop="openAddMark(assemble)"
          >
            <YButton
              class="table-operation__create-mark"
              type="ghost"
              size="little"
              @click="openAddMark(assemble)"
            >
              <YIcon name="open-document" width="16" height="16" />
            </YButton>
          </YTableTd>
          <YTableTd
            class="center"
            :rowspan="assemble.marks?.length ? assemble.marks?.length + 1 : 2"
          >
            <TableImage
              class="assembly__table-image"
              :ava-path="assemble.image"
              :ava-alt="assemble.name"
            />
          </YTableTd>
          <YTableTd
            :rowspan="assemble.marks?.length ? assemble.marks?.length + 1 : 2"
          >
            {{ assemble.articl }}
          </YTableTd>
          <YTableTd
            :rowspan="assemble.marks?.length ? assemble.marks?.length + 1 : 2"
            @mousedown.stop
            @click.stop="openObject(assemble.entityId, assemble.entityType)"
          >
            <button
              class="none link"
              @click="openObject(assemble.entityId, assemble.entityType)"
            >
              {{ assemble.name }}
            </button>
            <AlertTriangle
              v-if="assemble.attention"
              :description="assemble.description"
            />
            <DiscontinuedIcon v-if="assemble.discontinued" />
          </YTableTd>
          <YTableTd
            :rowspan="assemble.marks?.length ? assemble.marks?.length + 1 : 2"
            class="center"
          >
            {{ assemble.count }}
          </YTableTd>
          <YTableTd
            :rowspan="assemble.marks?.length ? assemble.marks?.length + 1 : 2"
            class="center"
          >
            {{ assemble.dateByUrgency }}
          </YTableTd>
          <YTableTd
            :rowspan="assemble.marks?.length ? assemble.marks?.length + 1 : 2"
            class="center"
          >
            {{ assemble.datePlanOrdered }}
          </YTableTd>
          <YTableTd
            class="center"
            :rowspan="assemble.marks?.length ? assemble.marks?.length + 1 : 2"
            @click.stop="assemble.operations > 0 && openOperationPath(assemble)"
            @mousedown.stop
          >
            <button
              v-if="assemble.operations > 0"
              class="none link"
              @click="openOperationPath(assemble)"
            >
              {{ assemble.operations }}
            </button>
            <template v-else>
              {{ assemble.operations }}
            </template>
          </YTableTd>
          <YTableTd
            class="center table-operation__td-badges"
            :rowspan="assemble.marks?.length ? assemble.marks?.length + 1 : 2"
          >
            <YBadges
              class="table-operation__badges"
              disabled
              :text="assemble.status"
              :type="assemble.statusBadgesType"
            />
          </YTableTd>
          <YTableTd
            :rowspan="assemble.marks?.length ? assemble.marks?.length + 1 : 2"
            class="center"
          >
            {{ assemble.maked }}
          </YTableTd>
          <YTableTd
            :rowspan="assemble.marks?.length ? assemble.marks?.length + 1 : 2"
            class="center"
          >
            {{ assemble.remainder }}
          </YTableTd>
          <YTableTd
            :rowspan="assemble.marks?.length ? assemble.marks?.length + 1 : 2"
            class="center"
          >
            {{ assemble.preTime }}
          </YTableTd>
          <YTableTd
            :rowspan="assemble.marks?.length ? assemble.marks?.length + 1 : 2"
            class="center"
          >
            {{ assemble.auxTime }}
          </YTableTd>
          <YTableTd
            :rowspan="assemble.marks?.length ? assemble.marks?.length + 1 : 2"
            class="center"
          >
            {{ assemble.mainTime }}
          </YTableTd>
        </YTableRow>
        <template v-if="assemble.marks.length">
          <YTableRow
            v-for="(mark, inx) of assemble.marks"
            :key="inx"
            @dblclick="openUpdateMark(assemble, mark.id)"
          >
            <YTableTd
              @click="openPopover(state, 'openMarkPopover', mark.id)"
              @dblclick.stop
            >
              <YPopover
                :data-testid="`${props.dataTestid}-Popover2-${mark.id}`"
                :is-show="state.openMarkPopover[mark.id]"
                @close="() => (state.openMarkPopover[mark.id] = false)"
                :options="[
                  {
                    value: 'Примечание',
                    function: () => openDescription(mark.description)
                  }
                ]"
              />
            </YTableTd>
            <YTableTd class="center">
              <span class="max-content">
                {{ mark.dateExecution }}
              </span>
            </YTableTd>
            <YTableTd class="center">
              {{ mark.countOfComplete }}
            </YTableTd>
            <YTableTd class="center"> {{ mark.executor }} </YTableTd>
          </YTableRow>
        </template>
        <YTableRow v-else>
          <YTableTd colspan="4" />
        </YTableRow>
      </template>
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
      :open="state.showProduct"
      @unmount="state.showProduct = false"
      :data-testid="`TableOperation-ModalProduct${state.parametrsObj}`"
    />
    <ModalCbed
      :id="state.parametrsObj"
      @unmount="state.showCbed = false"
      :open="state.showCbed"
      :data-testid="`TableOperation-ModalCbed${state.parametrsObj}`"
    />
    <ModalOperationPath
      :open="state.isShowAssembleOperation"
      :assemble-id="state.assembleProps?.id"
      :data-testid="`TableOperation-ModalOperationPath${state.assembleProps?.id}`"
      @unmount-save="unmountOperationPath"
      @unmount-close="unmountCloseModal"
    />
  </Teleport>
</template>

<script setup lang="ts">
import { random } from 'lodash';
import { showMessage, toPascalCase } from '@/utils/';
import { onBeforeMount, reactive } from 'vue';
import { useRouter } from 'vue-router';
import { useAssembleStore } from '@/stores/assemble';
import {
  EntityTypes,
  ModelMarks,
  ProductionOperationType,
  moreMinusNum
} from '@sep-erp-server/zod-shared';

import TableImage from '@/UI/TableImage.vue';
import DiscontinuedIcon from '@/UI/DiscontinuedIcon.vue';
import AlertTriangle from '@/UI/AlertTriangle.vue';

import ModalMark from '@/components/Sclad/ModalMark.vue';
import ModalOpenFile from '@/components/FileBase/ModalOpenFile.vue';
import ModalCbed from '@/components/CbEd/ModalCbed.vue';
import ModalDescription from '@/UI/ModalDescription.vue';
import ModalShipmentsToIzed from '@/components/Sclad/ModalShipmentsToIzed.vue';
import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';
import ModalOperationPath from '@/components/Assembly/ModalOperationPath.vue';

import type {
  ITableOperationProps,
  ITableOperationEmits
} from '@/components/Assembly/interfaces/interfaces';

const router = useRouter();
const assembleStore = useAssembleStore();

const emits = defineEmits<ITableOperationEmits>();
const props = withDefaults(defineProps<ITableOperationProps>(), {
  dataTestid: 'TableOperation-BodyContainer'
});

const state = reactive({
  selectMarkId: null,
  markUpdateKey: null,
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
  searchString: '',

  assemblyWorkings: [],
  assemblySet: null,

  parametrsObj: null,

  checkOperations: new Set(),
  openPopover: {},
  openMarkPopover: {},
  assembleProps: null,
  isShowAssembleOperation: false
});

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

const unmountOperationPath = async assemble => {
  if (assemble?.id) {
    assembleStore.updateProcessAssemble(assemble);
  }
};

const handlePagination = (event: Event): void => {
  emits('unmount-pagination', event);
};

const handleCheckAll = (val: boolean | null): void => {
  if (val === null) return;
  if (val) props.tableBody.forEach(item => state.checkOperations.add(item.id));
  else state.checkOperations.clear();
};

const openPopover = <T extends Record<string, any>>(
  state: T,
  key: keyof T,
  id: number
): void => {
  if (typeof state[key] !== 'object' || state[key] === null) {
    state[key] = {} as T[keyof T];
  }

  const stateObj = state[key] as Record<number, boolean>;
  stateObj[id] = !stateObj[id];
};

const closePopover = (id: number): void => {
  state.openPopover[id] = false;
};

/*
const setObject = ass => {
  state.assemblySet = ass;
};
*/

const handleSearch = (str: string): void => {
  state.checkOperations.clear();
  state.searchString = str;
  emits('unmount-search', str);
};

const handleCheck = (entity): void => {
  // state.selectIzd = entity;
  if (state.checkOperations.has(entity.id)) {
    state.checkOperations.delete(entity.id);
  } else {
    state.checkOperations.add(entity.id);
  }
};

const openObject = (entityId: number, type: EntityTypes) => {
  if (!entityId) return showMessage('', 'Нет детали!', 'w');

  state.parametrsObj = entityId;
  if (type === EntityTypes.cbed) {
    state.showCbed = true;
  } else {
    state.showProduct = true;
  }
};

const openDescription = (description: string) => {
  state.showDescription = true;
  state.description = description;
};

const openShipmentsModal = ass => {
  if (!ass?.entity?.id) return showMessage('', 'Ошибка', 'e');

  state.shipmentKey = random(1, 999);

  state.typeForShipment =
    ass.type_izd === 'cbed' ? EntityTypes.cbed : EntityTypes.product;
  state.idForSchipment = ass.entity.id;
};

const openAddMark = (ass): void => {
  if (props.isAssembly && ass.current?.inx === 1)
    return showMessage(
      '',
      'Вы не можете обновить вручную данную операцию',
      'w'
    );

  const createdCount = ass.marks.reduce((prev, current) => {
    prev += moreMinusNum(current.kol - current.quantity_shipped);
  }, 0);

  if (createdCount >= ass.current.maxCreateByComplect)
    return showMessage('', 'Вы не можете добавить отметки о выполнении', 'w');

  state.operationId = ass.current.id;
  state.maxByComplect = ass.current.maxCreateByComplect;
  state.assembleId = ass.id;
  state.markKey = random(1, 999);
};

const openUpdateMark = (ass, markId: Pick<ModelMarks, 'id'>): void => {
  if (props.isAssembly && ass.current.idx === 1)
    return showMessage(
      '',
      'Вы не можете обновить вручную данную операцию',
      'w'
    );

  state.operationId = ass.current.id;
  state.maxByComplect = ass.maxCreateByComplect;
  state.selectMarkId = markId;
  state.markUpdateKey = random(1, 999);
};

const openOperationPath = assemble => {
  if (assemble?.operations === 0)
    return showMessage('', 'Нет Технологической операции! ', 'w');

  state.assembleProps = assemble;
  state.isShowAssembleOperation = true;
};

/*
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
*/

onBeforeMount(async () => {
  if (!props.tableBody) return router.back();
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
  & .table-operation__th-popover2 {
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

td.table-operation__td-badges {
  padding: 0;
  padding-left: 8px;
}

button.table-operation__create-mark.ghost-yui-kit {
  background-color: var(--blue15);
  & .icon-yui-kit {
    color: var(--blue1);
  }
}

th.table-th.search {
  --th-vertical-padding: 4px;
  --th-horizontal-padding: 5px;
  background-color: var(--white);
}

.assembly__table-image {
  --width: 85px;
  --height: 76px;
  & :deep(img) {
    border-radius: 5px;
  }
}
</style>
