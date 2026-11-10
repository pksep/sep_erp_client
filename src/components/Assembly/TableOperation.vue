<template>
  <YTable
    class="assembly-table-operation"
    :data-testid="props.dataTestid"
    :data-tour-id="props.tourIdPrefix"
    :is-error="props.isErrorFetch"
    @error-handler="unmountRefreshTable"
    @unmount-scroll="handlePagination"
  >
    <template #colspan>
      <!-- popover1 -->
      <col
        class="no-print"
        style="width: 26px"
        :data-testid="`${props.dataTestid}-Table-ColumnPopover1`"
      />

      <!-- number -->
      <col
        style="width: 40px"
        :class="{
          'no-print': !props.selected.has('number')
        }"
        :data-testid="`${props.dataTestid}-Table-ColumnNumber`"
      />

      <!-- createMark -->
      <col
        class="no-print"
        style="width: 71px"
        :data-testid="`${props.dataTestid}-Table-ColumnCreateMark`"
      />

      <!-- image -->
      <col
        style="width: 95px"
        :class="{
          'no-print': !props.selected.has('image')
        }"
        :data-testid="`${props.dataTestid}-Table-ColumnImage`"
      />

      <!-- type -->
      <col
        style="width: 50px"
        :class="{
          'no-print': !props.selected.has('type')
        }"
        :data-testid="`${props.dataTestid}-Table-ColumnType`"
      />

      <!-- articl -->
      <col
        style="width: 140px"
        :class="{
          'no-print': !props.selected.has('articl')
        }"
        :data-testid="`${props.dataTestid}-Table-ColumnArticl`"
      />

      <!-- name -->
      <col
        style="width: 180px"
        :class="{
          'no-print': !props.selected.has('name')
        }"
        :data-testid="`${props.dataTestid}-Table-ColumnName`"
      />

      <!-- count -->
      <col
        style="width: 80px"
        :class="{
          'no-print': !props.selected.has('count')
        }"
        :data-testid="`${props.dataTestid}-Table-ColumnCount`"
      />

      <!-- status -->
      <col
        style="width: 100px"
        :class="{
          'no-print': !props.selected.has('status')
        }"
        :data-testid="`${props.dataTestid}-Table-ColumnStatus`"
      />

      <!-- maked -->
      <col
        style="width: 80px"
        :class="{
          'no-print': !props.selected.has('maked')
        }"
        :data-testid="`${props.dataTestid}-Table-ColumnMaked`"
      />

      <!-- remainder -->
      <col
        style="width: 80px"
        :class="{
          'no-print': !props.selected.has('remainder')
        }"
        :data-testid="`${props.dataTestid}-Table-ColumnRemainder`"
      />

      <!-- timeNorm (preTime) -->
      <col
        style="width: 70px"
        :class="{
          'no-print': !props.selected.has('timeNorm')
        }"
        :data-testid="`${props.dataTestid}-Table-ColumnPreTime`"
      />

      <!-- timeNorm (auxTime) -->
      <col
        style="width: 70px"
        :class="{
          'no-print': !props.selected.has('timeNorm')
        }"
        :data-testid="`${props.dataTestid}-Table-ColumnAuxTime`"
      />

      <!-- timeNorm (mainTime) -->
      <col
        style="width: 70px"
        :class="{
          'no-print': !props.selected.has('timeNorm')
        }"
        :data-testid="`${props.dataTestid}-Table-ColumnMainTime`"
      />

      <!-- popover2 -->
      <col
        class="no-print"
        style="width: 26px"
        :data-testid="`${props.dataTestid}-Table-ColumnPopover2`"
      />

      <!-- marks (dateExecution) -->
      <col
        style="width: 80px"
        :data-testid="`${props.dataTestid}-Table-ColumnDateExecution`"
      />

      <!-- marks (countOfComplete) -->
      <col
        style="width: 80px"
        :data-testid="`${props.dataTestid}-Table-ColumnCountOfComplete`"
      />

      <!-- marks (executor) -->
      <col
        style="width: 140px"
        :data-testid="`${props.dataTestid}-Table-ColumnExecutor`"
      />
    </template>

    <template #head>
      <YHeadTableRow :data-testid="`${props.dataTestid}-TableRow`">
        <YTableTh
          v-if="false"
          class="table-operation__th-checkbox no-print"
          rowspan="2"
          :data-testid="`${props.dataTestid}-TableHeader-Checkbox`"
        >
          <YCheckbox
            size="small"
            :data-testid="`${props.dataTestid}-TableHeader-CheckboxSelectAll`"
            :disabled="props.tableBody.length === 0"
            :modelValue="
              state.checkOperations.size === props.tableBody.length &&
              props.tableBody.length !== 0
            "
            @change="handleCheckAll"
          />
        </YTableTh>

        <template v-for="item of props.tableHeader.header" :key="item.label">
          <YTableTh
            :class="[
              `table-operation__th-${item.label}`,
              {
                'table-operation__th-checked': props.selected.has(item.label),
                'no-print':
                  !props.selected.has(item.label) ||
                  item.label === 'checkbox' ||
                  item.label === 'createMark'
              }
            ]"
            :colspan="item.colspan || 1"
            :data-testid="`${props.dataTestid}-TableHeader-${toPascalCase(item.label)}`"
            :data-tour-id="
              props.tourIdPrefix
                ? `${props.tourIdPrefix}-TableHeader-${toPascalCase(item.label)}`
                : undefined
            "
            :rowspan="item.rowspan || 2"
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
            :class="[
              `table-operation__th_2 table-operation__th_2-${item.label}`,
              {
                'table-operation__th-checked': props.selected.has(
                  item.parentLabel
                ),
                'no-print': !props.selected.has(item.parentLabel)
              }
            ]"
            :data-testid="`${props.dataTestid}-TableHeader2-${toPascalCase(item.label)}`"
            :data-tour-id="
              props.tourIdPrefix
                ? `${props.tourIdPrefix}-TableHeader2-${toPascalCase(item.label)}`
                : undefined
            "
          >
            <YTooltip
              v-if="item.tooltip?.label"
              :data-testid="`${props.dataTestid}-TableHeader2-${toPascalCase(item.label)}Tooltip`"
              :hint="$tt(`tableOperation.${item.tooltip.label}`)"
              :position="item.tooltip?.position"
            >
              {{ $tt(`tableOperation.${item.label}`) }}
            </YTooltip>

            <template v-else>
              {{ $tt(`tableOperation.${item.label}`) }}
            </template>
          </YTableTh>
        </template>
      </YHeadTableRow>

      <YHeadTableRow :data-testid="`${props.dataTestid}-Search-Row`">
        <YTableTh
          class="search"
          colspan="18"
          :data-testid="`${props.dataTestid}-SearchRow-Search`"
          :data-tour-id="
            props.tourIdPrefix ? `${props.tourIdPrefix}-Search` : undefined
          "
        >
          <YSearch
            v-model="state.searchString"
            class="large-table__search"
            show-history
            :data-testid="`${props.dataTestid}-SearchInput`"
            :placeholder="$tt('tableOperation.placeholder')"
            @enter="handleSearch"
          />
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #body>
      <template v-if="props.isLoading">
        <YTableRow
          v-for="rowIdx in SKELETON_ROWS_COUNT"
          :key="rowIdx"
          class="table-operation__skeleton-row"
          :data-testid="`${props.dataTestid}-SkeletonRow-${rowIdx}`"
        >
          <YTableTd
            v-for="cellIdx in SKELETON_COLUMNS_COUNT"
            :key="cellIdx"
            class="table-operation__skeleton-cell"
            :data-testid="`${props.dataTestid}-SkeletonRow-${rowIdx}-Cell-${cellIdx}`"
          >
            <YSkeleton
              class="table-operation__skeleton"
              :class="{
                'table-operation__skeleton_image':
                  cellIdx === IMAGE_SKELETON_COLUMN_INDEX
              }"
            />
          </YTableTd>
        </YTableRow>
      </template>

      <template
        v-for="assemble of props.isLoading ? [] : props.tableBody"
        :key="assemble.number"
      >
        <YTableRow
          :data-testid="`${props.dataTestid}-TableBody-TableRow${assemble.id}`"
          @mousedown="handleCheck(assemble)"
        >
          <YTableTd
            v-if="false"
            class="center table-operation__td-checkbox no-print"
            :data-testid="`${props.dataTestid}-TableBody-Checkbox`"
            :rowspan="assemble.marks?.length ? assemble.marks?.length + 1 : 2"
          >
            <YCheckbox
              size="small"
              :data-testid="`${props.dataTestid}-TableBody-CheckboxSelect`"
              :model-value="state.checkOperations.has(assemble.id)"
              @mousedown.stop
              @update:model-value="() => handleCheck(assemble)"
            />
          </YTableTd>

          <YTableTd
            class="table-operation__td-popover no-print"
            :data-testid="`${props.dataTestid}-TableBody-Popover`"
            :rowspan="assemble.marks?.length ? assemble.marks?.length + 1 : 2"
            @click.stop="
              togglePopover(`${assemble.id} + ${assemble.entityId}`, $event)
            "
          >
            <div class="table-operation__wrapper">
              <ActionPopover
                tooltip="Список заказов"
                :data-testid="`${props.dataTestid}-MainPopover-${assemble.id}`"
                :is-show="
                  statePopovers.popoverOpen[
                    `${assemble.id} + ${assemble.entityId}`
                  ]
                "
                :options="[
                  {
                    value: 'Список заказов',
                    permission: ORDERS_LIST_VIEW_POLICY,
                    function: () => {
                      openShipmentsModal(assemble);
                    }
                  }
                ]"
                @click.stop="
                  togglePopover(`${assemble.id} + ${assemble.entityId}`, $event)
                "
                @close="closePopover"
              />
            </div>
          </YTableTd>

          <YTableTd
            class="center"
            :class="{
              'no-print': !props.selected.has('number')
            }"
            :data-testid="`${props.dataTestid}-TableBody-Index`"
            :rowspan="assemble.marks?.length ? assemble.marks?.length + 1 : 2"
          >
            {{ assemble.number }}
          </YTableTd>

          <YTableTd
            class="table-operation__td-create-mark center no-print"
            :data-testid="`${props.dataTestid}-TableBody-CreateMark`"
            :rowspan="assemble.marks?.length ? assemble.marks?.length + 1 : 2"
            @click.stop="openAddMark(assemble)"
            @mousedown.stop
          >
            <div class="table-operation__create-mark-wrapper">
              <YButton
                class="table-operation__create-mark"
                size="little"
                type="secondary"
                @click="openAddMark(assemble)"
              >
                <YIcon height="16" name="open-document" width="16" />
              </YButton>
            </div>
          </YTableTd>

          <YTableTd
            class="center assembly__td--long-names"
            :class="{
              'no-print': !props.selected.has('image')
            }"
            :data-testid="`${props.dataTestid}-TableBody-Image`"
            :rowspan="assemble.marks?.length ? assemble.marks?.length + 1 : 2"
          >
            <TableImage
              class="assembly__table-image"
              :ava-alt="assemble.name"
              :ava-path="assemble.image"
            />
          </YTableTd>

          <YTableTd
            class="assembly__td-type center"
            :class="{
              'no-print': !props.selected.has('type')
            }"
            :data-testid="`${props.dataTestid}-TableBody-Type`"
            :rowspan="assemble.marks?.length ? assemble.marks?.length + 1 : 2"
          >
            <div class="assembly__type">
              <YBadges
                type="contrast-blue"
                disabled
                :text="assemble.type == EntityTypes.product ? 'ИЗД' : 'СБ'"
              />
            </div>
          </YTableTd>

          <YTableTd
            :class="{
              'no-print': !props.selected.has('articl')
            }"
            :data-testid="`${props.dataTestid}-TableBody-Designation`"
            :rowspan="assemble.marks?.length ? assemble.marks?.length + 1 : 2"
          >
            {{ assemble.articl }}
          </YTableTd>

          <YTableTd
            v-permission-disabled="
              getCatalogEntityViewPermission(assemble.type)
            "
            class="assembly__td--long-names table-operation__td_name link"
            :class="{
              'no-print': !props.selected.has('name')
            }"
            :data-testid="`${props.dataTestid}-TableBody-Name`"
            :rowspan="assemble.marks?.length ? assemble.marks?.length + 1 : 2"
            @click.stop="openObject(assemble.entityId, assemble.type)"
            @mousedown.stop
          >
            <TableNameCell
              :attention="assemble.attention"
              :description="assemble.description"
              :discontinued="assemble.discontinued"
              :footer-data-testid="`${props.dataTestid}-TableBody-NameFooter-${assemble.id}`"
              :is-ordered-by-stock-order="assemble.isOrderedByStockOrder"
              :is-show-readness="false"
              :operations="assemble.operations"
              :readness="0"
              @unmount-click-operation="openOperationPath(assemble)"
            >
              {{ assemble.name }}
            </TableNameCell>
          </YTableTd>

          <YTableTd
            class="center"
            :class="{
              'no-print': !props.selected.has('count')
            }"
            :data-testid="`${props.dataTestid}-TableBody-Count`"
            :rowspan="assemble.marks?.length ? assemble.marks?.length + 1 : 2"
          >
            {{ assemble.count }}
          </YTableTd>

          <YTableTd
            class="center table-operation__td-badges"
            :class="{
              'no-print': !props.selected.has('status')
            }"
            :data-testid="`${props.dataTestid}-TableBody-Status`"
            :rowspan="assemble.marks?.length ? assemble.marks?.length + 1 : 2"
          >
            <div class="table-operation__badges">
              <YBadges
                disabled
                :text="assemble.status"
                :type="assemble.statusBadgesType"
              />
            </div>
          </YTableTd>

          <YTableTd
            class="center"
            :class="{
              'no-print': !props.selected.has('maked')
            }"
            :data-testid="`${props.dataTestid}-TableBody-Maked`"
            :rowspan="assemble.marks?.length ? assemble.marks?.length + 1 : 2"
          >
            {{ assemble.maked }}
          </YTableTd>

          <YTableTd
            class="center"
            :class="{
              'no-print': !props.selected.has('remainder')
            }"
            :data-testid="`${props.dataTestid}-TableBody-Remainder`"
            :rowspan="assemble.marks?.length ? assemble.marks?.length + 1 : 2"
          >
            {{ assemble.remainder }}
          </YTableTd>

          <YTableTd
            class="center assembly__td--time"
            :class="{
              'no-print': !props.selected.has('timeNorm')
            }"
            :data-testid="`${props.dataTestid}-TableBody-PreTime`"
            :rowspan="assemble.marks?.length ? assemble.marks?.length + 1 : 2"
          >
            {{ assemble.preTime }}
          </YTableTd>

          <YTableTd
            class="center assembly__td--time"
            :class="{
              'no-print': !props.selected.has('timeNorm')
            }"
            :data-testid="`${props.dataTestid}-TableBody-AuxTime`"
            :rowspan="assemble.marks?.length ? assemble.marks?.length + 1 : 2"
          >
            {{ assemble.auxTime }}
          </YTableTd>

          <YTableTd
            class="center table-operation__td-main-time assembly__td--time"
            :class="{
              'no-print': !props.selected.has('timeNorm')
            }"
            :data-testid="`${props.dataTestid}-TableBody-MainTime`"
            :rowspan="assemble.marks?.length ? assemble.marks?.length + 1 : 2"
          >
            {{ assemble.mainTime }}
          </YTableTd>
        </YTableRow>

        <template v-if="assemble.marks.length">
          <YTableRow
            v-for="(mark, inx) of assemble.marks"
            :key="inx"
            :class="[
              'table-operation__row-marks',
              {
                'table-operation__brak': mark.brak
              }
            ]"
            :data-testid="`${props.dataTestid}-TableBody-Marks`"
            @dblclick="openUpdateMark(assemble, mark.id)"
          >
            <YTableTd
              class="table-operation__td-popover td-popover"
              :data-testid="`${props.dataTestid}-MarksBody-Popover`"
              @click.stop="toggleMarkPopover(mark.id, $event)"
              @dblclick.stop
            >
              <div class="table-operation__wrapper">
                <YPopover
                  position="top-right"
                  tooltip="Примечание"
                  :data-testid="`${props.dataTestid}-Popover2-${mark.id}`"
                  :is-show="stateMarkPopovers.popoverOpen[mark.id]"
                  :options="[
                    {
                      value: 'Примечание',
                      function: () => openDescription(mark.description)
                    }
                  ]"
                  @click.stop="toggleMarkPopover(mark.id, $event)"
                  @close="closePopover"
                />
              </div>
            </YTableTd>

            <YTableTd
              class="center"
              :data-testid="`${props.dataTestid}-MarksBody-DateExecution`"
            >
              <span class="max-content">
                {{ mark.dateExecution }}
              </span>
            </YTableTd>

            <YTableTd
              class="center"
              :data-testid="`${props.dataTestid}-MarksBody-CountOfComplete`"
            >
              {{ mark.countOfComplete }}
            </YTableTd>

            <YTableTd
              class="center"
              :data-testid="`${props.dataTestid}-MarksBody-Executor`"
            >
              {{ mark.executor }}
            </YTableTd>
          </YTableRow>
        </template>

        <YTableRow v-else :data-testid="`${props.dataTestid}-Marks-Empty`">
          <YTableTd
            colspan="4"
            :data-testid="`${props.dataTestid}-MarksBody-Empty`"
          />
        </YTableRow>
      </template>

      <YTableRow
        v-if="props.isPaginating && !props.isLoading"
        class="table-operation__skeleton-row"
        :data-testid="`${props.dataTestid}-PaginationSkeletonRow`"
      >
        <YTableTd
          v-for="cellIdx in SKELETON_COLUMNS_COUNT"
          :key="cellIdx"
          class="table-operation__skeleton-cell"
          :data-testid="`${props.dataTestid}-PaginationSkeletonCell-${cellIdx}`"
        >
          <YSkeleton
            class="table-operation__skeleton"
            :class="{
              'table-operation__skeleton_image':
                cellIdx === IMAGE_SKELETON_COLUMN_INDEX
            }"
          />
        </YTableTd>
      </YTableRow>
    </template>
  </YTable>

  <Teleport to="body">
    <ModalOpenFile
      :data-testid="`TableOperation-ModalOpenFile${state.keyWhenModalGenerateFileOpen}`"
      :open="state.isShowFileModal"
      :parametrs="state.itemFiles"
      @unmount="unmountCloseModal"
    />

    <ModalDescription
      :data-testid="`TableOperation-ModalDescription-${state.description}`"
      :open="state.showDescription"
      :parametrs="state.description"
      @unmount-close="state.showDescription = false"
    />

    <ModalMark
      :data-testid="`TableOperation-ModalMark-Update${state.selectMarkId}`"
      :mark-id="state?.selectMarkId"
      :max-by-complect="state?.maxByComplect"
      :open="state?.isShowMarkUpdateModal"
      :update="true"
      @close="unmountCloseModal"
      @unmount="unmountMarksUpdate"
    />

    <ModalMark
      :id="state?.assembleId"
      :data-testid="`TableOperation-ModalMark-Create${state.assembleId}`"
      :max-by-complect="state?.maxByComplect"
      :open="state?.isShowMarkModal"
      :operation-id="state?.operationId"
      :t-operation-id="state?.assembleTOId"
      :type-izd="ProductionOperationType.assembly"
      @close="unmountCloseModal"
      @unmount="unmountMarks"
    />

    <ModalShipmentsToIzed
      :id="state.idForSchipment"
      :data-testid="`TableOperation-ModalShipmentsToIzed${state.idForSchipment}`"
      :open="state.openShipment"
      :type="state.typeForShipment"
      @unmount-close="state.openShipment = false"
    />

    <ModalProduct
      :id="state.parametrsObj"
      :data-testid="`TableOperation-ModalProduct${state.parametrsObj}`"
      :open="state.showProduct"
      @unmount-close="unmountCloseModal"
    />

    <ModalCbed
      :id="state.parametrsObj"
      :data-testid="`TableOperation-ModalCbed${state.parametrsObj}`"
      :open="state.showCbed"
      @unmount-close="unmountCloseModal"
    />

    <ModalOperationPath
      :assemble-id="state.assembleProps?.id"
      :data-testid="`TableOperation-ModalOperationPath${state.assembleProps?.id}`"
      :open="state.isShowAssembleOperation"
      @unmount-close="unmountCloseModal"
      @unmount-save="unmountOperationPath"
    />
  </Teleport>
</template>

<script setup lang="ts">
import { ORDERS_LIST_VIEW_POLICY } from '@/utils/permissions/permission-policies';
import ActionPopover from '@/UI/ActionPopover/ActionPopover.vue';
import { random } from 'lodash';
import { showMessage, toPascalCase } from '@/utils/';
import { defineAsyncComponent, onBeforeMount, reactive } from 'vue';
import { useRouter } from 'vue-router';
import type { ModelAssemble, ModelMarks } from '@pksep/zod-shared';
import {
  EntityTypes,
  ProductionOperationType,
  moreMinusNum
} from '@pksep/zod-shared';
import usePopover from '@/extensions/popover/use-popover';

import TableImage from '@/UI/TableImage.vue';

import type {
  ITableOperationProps,
  ITableOperationEmits,
  IAssemblyTableOperationBodyItem
} from '@/components/Assembly/interfaces/interfaces';
import TableNameCell from '@/UI/Table/TableNameCell.vue';
import { useCatalogEntityPermissions } from '@/extensions/use-catalog-entity-permissions';

const ModalOpenFile = defineAsyncComponent(
  () => import('@/components/FileBase/ModalOpenFile.vue')
);

const ModalDescription = defineAsyncComponent(
  () => import('@/UI/ModalDescription.vue')
);

const ModalMark = defineAsyncComponent(
  () => import('@/components/Sclad/ModalMark.vue')
);

const ModalShipmentsToIzed = defineAsyncComponent(
  () => import('@/components/Sclad/ModalShipmentsToIzed.vue')
);

const ModalProduct = defineAsyncComponent(
  () => import('@/components/BaseProduct/ModalProduct.vue')
);

const ModalCbed = defineAsyncComponent(
  () => import('@/components/CbEd/ModalCbed.vue')
);

const ModalOperationPath = defineAsyncComponent(
  () => import('@/components/Assembly/ModalOperationPath.vue')
);

const router = useRouter();
const { canViewCatalogEntity, getCatalogEntityViewPermission } =
  useCatalogEntityPermissions();

const emits = defineEmits<ITableOperationEmits>();
const props = withDefaults(defineProps<ITableOperationProps>(), {
  dataTestid: 'TableOperation-BodyContainer',
  isErrorFetch: false,
  isLoading: false,
  isPaginating: false
});

const SKELETON_ROWS_COUNT = 10;
const SKELETON_COLUMNS_COUNT = 18;
const IMAGE_SKELETON_COLUMN_INDEX = 4;

const { closePopover, togglePopover, state: statePopovers } = usePopover();
const { togglePopover: toggleMarkPopover, state: stateMarkPopovers } =
  usePopover();

const state = reactive({
  selectMarkId: null,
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

  showNormTime: false,

  openShipment: false,
  idForSchipment: null,
  typeForShipment: null,
  searchString: props.searchValue || '',

  assemblyWorkings: [],
  assemblySet: null,

  parametrsObj: null,

  checkOperations: new Set(),
  openPopover: {},
  openMarkPopover: {},
  assembleProps: null,
  isShowAssembleOperation: false,
  isShowFileModal: false,
  isShowMarkModal: false,
  isShowMarkUpdateModal: false
});

/** Передаёт изменённую отметку владельцу локальной таблицы. */
const unmountMarksUpdate = (res: ModelMarks | null): void => {
  if (res?.id) {
    // Каждая таблица обновляет собственный экземпляр состояния.
    emits('mark-updated', res);
  }
};

const unmountCloseModal = (): void => {
  state.isShowAssembleOperation = false;
  state.isShowFileModal = false;
  state.isShowMarkModal = false;
  state.isShowMarkUpdateModal = false;
  state.showProduct = false;
  state.showCbed = false;
};

/** Передаёт созданную отметку, сохраняя обработку закрытия модального окна. */
const unmountMarks = (res: ModelMarks | 'closed' | null): void | boolean => {
  if (res === 'closed') return false;
  if (res) {
    // Подтверждённая отметка применяется только к таблице-родителю.
    emits('mark-added', res);
  }
};

/** Передаёт сохранённый техпроцесс владельцу строк сборки. */
const unmountOperationPath = async (assemble: ModelAssemble): Promise<void> => {
  if (assemble?.id) {
    // Прежний пересчёт выполняется в composable таблицы-родителя.
    emits('process-updated', assemble);
  }
};

const isVerticalScroll = (event: Event): boolean => {
  const target = event.target as HTMLElement;
  return target.scrollHeight > target.clientHeight;
};

const handlePagination = (event: Event): void => {
  if (isVerticalScroll(event)) {
    emits('unmount-pagination', event);
  }
};

/**
 * Запрашивает повторную загрузку сборочных операций у родительского компонента.
 */
const unmountRefreshTable = (): void => {
  // Компонент-владелец повторяет запрос с текущими фильтрами и страницей.
  emits('unmount-refresh');
};

const handleCheckAll = (val: boolean | null): void => {
  if (val === null) return;
  if (val) props.tableBody.forEach(item => state.checkOperations.add(item.id));
  else state.checkOperations.clear();
};

const handleSearch = (str: string): void => {
  state.checkOperations.clear();
  state.searchString = str;
  emits('unmount-search', str);
};

const handleCheck = (
  entity: Pick<IAssemblyTableOperationBodyItem, 'id'>
): void => {
  if (state.checkOperations.has(entity.id)) {
    state.checkOperations.delete(entity.id);
  } else {
    state.checkOperations.add(entity.id);
  }
};

const openObject = (entityId: number, type: EntityTypes): void => {
  if (!entityId) return showMessage('', 'Нет детали!', 'w');
  if (!canViewCatalogEntity(type)) return;

  state.parametrsObj = entityId;
  if (type === EntityTypes.cbed) {
    state.showCbed = true;
  } else {
    state.showProduct = true;
  }
};

const openDescription = (description: string): void => {
  state.showDescription = true;
  state.description = description;
};

const openShipmentsModal = (ass: IAssemblyTableOperationBodyItem): void => {
  if (!ass?.entityId) return showMessage('', 'Ошибка', 'e');

  state.typeForShipment =
    ass.type === 'cbed' ? EntityTypes.cbed : EntityTypes.product;
  state.idForSchipment = ass.entityId;
  state.openShipment = true;
};

const openAddMark = (ass: IAssemblyTableOperationBodyItem): void => {
  if (props.isAssembly && ass.current?.inx === 1)
    return showMessage(
      '',
      'Вы не можете обновить вручную данную операцию',
      'w'
    );

  const createdCount = ass.marks.reduce(
    (acc, { kol, quantityShipped }) =>
      acc + moreMinusNum(kol - quantityShipped),
    0
  );

  if (createdCount >= ass.current.maxCreateByComplect)
    return showMessage(
      '',
      'Вы не можете создать большее количество отметок, чем в комплектации',
      'w'
    );

  state.operationId = ass.current.id;
  state.maxByComplect = ass.current.maxCreateByComplect;
  state.assembleId = ass.id;
  state.isShowMarkModal = true;
};

const openUpdateMark = (
  ass: IAssemblyTableOperationBodyItem,
  markId: number
): void => {
  if (props.isAssembly && ass.current?.inx === 1)
    return showMessage(
      '',
      'Вы не можете вносить изменения в операцию Комплектации, так как она выставляется автоматически',
      'w'
    );

  state.operationId = ass.current.id;
  state.maxByComplect = ass.current.maxCreateByComplect;
  state.selectMarkId = markId;
  state.isShowMarkUpdateModal = true;
};

const openOperationPath = (assemble: IAssemblyTableOperationBodyItem): void => {
  if (assemble?.operations === 0)
    return showMessage('', 'Нет Технологической операции! ', 'w');

  state.assembleProps = assemble;
  state.isShowAssembleOperation = true;
};

onBeforeMount(async () => {
  if (!props.tableBody) return router.back();
});
</script>

<style scoped>
.assembly-table-operation {
  & th.table-operation__th-checkbox {
    width: 50px;
    & input.checkbox-yui-kit {
      margin-top: 1px;
    }
  }
  & th.table-operation__th-popover1,
  & .table-operation__th-popover2 {
    width: 28px;
  }
  & th.table-operation__th-number {
    width: 45px;
  }
  & th.table-operation__th-createMark {
    width: 80px;
  }
  & th.table-operation__th-image,
  th.table-operation__th-articl {
    width: 140px;
  }
  & th.table-operation__th-name {
    width: 170px;
  }
  & th.table-operation__th-type {
    width: 60px;
  }
  & th.table-operation__th-count {
    width: 120px;
  }
  & th.table-operation__th-dateByUrgency,
  th.table-operation__th-maked,
  th.table-operation__th-remainder {
    width: 100px;
  }
  & th.table-operation__th-status {
    width: 110px;
  }
  & th.table-operation__th-timeNorm {
    width: 210px;
  }
  & th.table-operation__th-marks {
    width: 350px;
  }
}

.assembly-table-operation {
  & th.table-operation__th-checked {
    background-color: var(--table-surface-accent);
  }
  & th.table-operation__th_2 {
    color: var(--text-brand);
  }
  & th.table-th.table-operation__th_2-preTime {
    border-left: 0.5px solid var(--border-table);
  }
  & td.table-operation__td-checkbox {
    input.checkbox-yui-kit {
      margin-top: 3px;
    }
  }
  & td.table-operation__td-popover {
    & :deep(div.popover-yui-kit) {
      margin-top: 3px;
      margin-left: 1px;
    }
  }
  & td.table-operation__td-create-mark {
    & .table-operation__create-mark-wrapper {
      display: grid;
    }
    & button.table-operation__create-mark {
      justify-self: center;
    }
  }
  & td.table-operation__td-badges {
    & .table-operation__badges {
      display: grid;
      justify-content: start;
    }
  }
  & td.table-operation__td-main-time {
    border-right: 0.5px solid var(--border-table);
  }
}

button.table-operation__create-mark.ghost-yui-kit {
  & .icon-yui-kit {
    color: var(--text-brand);
  }
}

th.table-th.search {
  background-color: var(--surface-overlay);
}

.assembly__table-image {
  --width: 85px;
  --height: 76px;
  & :deep(img) {
    border-radius: 5px;
  }
}

.table-operation__skeleton {
  width: 100%;
  height: 20px;
}

.table-operation__skeleton_image {
  width: 85px;
  height: 76px;
  margin: 0 auto;
}

.table-operation__row-marks:nth-child(2) > * {
  border-top: 0;
}

tr.table-row:last-child > * {
  border-bottom-color: var(--border-table);
}

tr.table-row:nth-last-child(2) > * {
  border-bottom-color: var(--border-table);
}

td.assembly__td-type {
  div.assembly__type {
    justify-content: center;
    display: grid;
  }
}

.table-operation__wrapper {
  display: flex;
  justify-content: center;
}

td.assembly__td--long-names {
  word-wrap: break-word;
  & button {
    max-width: 100%;
  }
}

:deep(td.table-td[rowspan]) {
  position: relative;
  min-height: 125px;
  hyphens: auto;
  overflow-wrap: anywhere;
}

td.table-operation__td_name {
  overflow: hidden;
  position: relative;
}

td.assembly__td--time {
  overflow: hidden;
  hyphens: auto;
  overflow-wrap: anywhere;
}

tr.table-row.table-operation__brak {
  --table-surface-ban: var(--table-surface-ban);
  --ban-active-color: var(--ban-active-color);
  background-color: var(--table-surface-ban);
  &:hover,
  &.active {
    background-color: var(--ban-active-color);
  }
}
</style>
