<template>
  <div
    ref="dragScroll"
    class="table-specification table-yui-kit__border"
    data-testid="Specification-TableSpecification"
    :class="{ 'production-queue-drag-enabled': !props.disabled }"
  >
    <table class="table-yui-kit" :data-testid="props.dataTestid">
      <colgroup>
        <!-- № -->
        <col style="width: 40px" />

        <!-- Обозначение -->
        <col style="width: 140px" />

        <!-- Наименование -->
        <col style="width: 180px" />

        <!-- ЕИ -->
        <col style="width: 50px" />

        <!-- Кол-во -->
        <col style="width: 70px" />
      </colgroup>
      <thead
        class="table-yui-kit__thead"
        data-testid="Specification-TableSpecification-Thead"
      >
        <tr
          class="table-yui-kit__tr"
          data-testid="TableSpecification-Thead-TableRow"
        >
          <YTableTh
            class="table-specification__th"
            data-excel-column="number"
            data-testid="TableSpecification-Thead-Number"
            data-tour-id="TableSpecification-Column-Element-1"
            :class="{ 'selected-th': props.selectedColumns?.has('number') }"
          >
            №
          </YTableTh>

          <YTableTh
            class="table-specification__th"
            data-excel-column="designation"
            data-testid="TableSpecification-Thead-Designation"
            data-tour-id="TableSpecification-Column-Oboznachenie-2"
            :class="{
              'selected-th': props.selectedColumns?.has('designation')
            }"
          >
            Обозначение
          </YTableTh>

          <YTableTh
            class="table-specification__th"
            data-excel-column="name"
            data-testid="TableSpecification-Thead-Name"
            data-tour-id="TableSpecification-Column-Naimenovanie-3"
            :class="{ 'selected-th': props.selectedColumns?.has('name') }"
          >
            Наименование
          </YTableTh>

          <YTableTh
            class="table-specification__th"
            data-excel-column="unit"
            data-testid="TableSpecification-Thead-Ez"
            data-tour-id="TableSpecification-Column-Ei-4"
            :class="{ 'selected-th': props.selectedColumns?.has('unit') }"
          >
            ЕИ
          </YTableTh>

          <YTableTh
            class="table-specification__th"
            data-excel-column="quantity"
            data-testid="TableSpecification-Thead-Quantity"
            data-tour-id="TableSpecification-Column-KolVo-5"
            :class="{ 'selected-th': props.selectedColumns?.has('quantity') }"
          >
            Кол-во
          </YTableTh>
        </tr>
      </thead>

      <tbody
        class="table-yui-kit__tbody"
        data-testid="TableSpecification-Tbody"
      >
        <template
          v-for="(specification, idy) in state.tableSpecification"
          :key="idy"
        >
          <template v-if="specification.entities">
            <tr
              class="table-yui-kit__tr"
              :data-testid="`TableSpecification-Tbody-TableRowHead${idy}`"
            >
              <YTableTd
                class="table-specification__td table-specification__-th"
                colspan="5"
                :data-testid="`TableSpecification-TableRowHead-Title${idy}`"
              >
                {{ specification.title }}
              </YTableTd>
            </tr>
            <tr
              class="draggable-table__tr"
              :data-testid="`TableSpecification-DraggableTableRow${idy}`"
            >
              <YTableTd
                class="draggable-table__td"
                colspan="5"
                :data-testid="`TableSpecification-DraggableTableRow-TableCell${idy}`"
              >
                <table
                  class="draggable-table"
                  :data-testid="`TableSpecification-DraggableTable${idy}`"
                >
                  <Draggable
                    v-bind="productionQueueDragOptions"
                    handle=".table-yui-kit__draggable"
                    item-key="order"
                    tag="tbody"
                    :data-testid="`TableSpecification-DraggableTable-Body${idy}`"
                    :disabled
                    :group="productionQueueDragGroup"
                    :list="specification.entities"
                    @change="unmountChangeDraggable"
                    @end="stopQueueDrag"
                    @start="startQueueDrag"
                    @unchoose="stopQueueDrag"
                  >
                    <template #item="{ element: entity, index: index }">
                      <template v-if="entity">
                        <YTableRow
                          :key="entity.id"
                          class="table-yui-kit__tr table-yui-kit__draggable"
                          :class="{ 'drag-handle_active': !props.disabled }"
                          :data-testid="`TableSpecification-TableRowEntity${entity.id}`"
                        >
                          <YTableTd
                            class="table-specification__td"
                            width="10%"
                            :data-testid="`TableSpecification-TableEntity-TableDataIndex${entity.id}`"
                          >
                            {{ (sectionRowOffsets[idy] ?? 0) + index + 1 }}
                          </YTableTd>
                          <YTableTd
                            v-permission-disabled="
                              getCatalogEntityViewPermission(specification.type)
                            "
                            class="table-specification__td"
                            width="25%"
                            :data-testid="`TableSpecification-TableEntity-TableDataDesignation${entity.id}`"
                            @click="clickFn(specification.type, entity.id)"
                          >
                            {{ entity.designation }}
                          </YTableTd>
                          <YTableTd
                            v-permission-disabled="
                              getCatalogEntityViewPermission(specification.type)
                            "
                            class="table-specification__td table-specification__td_text-start"
                            width="40%"
                            :data-testid="`TableSpecification-TableEntity-TableDataName${entity.id}`"
                            @click="clickFn(specification.type, entity.id)"
                          >
                            {{ entity.name }}
                            <AlertTriangle
                              v-if="entity?.attention"
                              :text="entity?.description"
                            />
                            <DiscontinuedIcon v-if="entity.discontinued" />
                          </YTableTd>
                          <YTableTd
                            class="table-specification__td"
                            width="10%"
                            :data-testid="`TableSpecification-TableEntity-TableDataUnit${entity.id}`"
                          >
                            <span
                              :data-testid="`TableSpecification-TableEntity-TableDataUnit${entity.id}`"
                            >
                              {{ getUnitShortName(entity.measureId) }}
                            </span>
                          </YTableTd>
                          <YTableTd
                            class="table-specification__td table-specification__td-center"
                            width="15%"
                            :data-testid="`TableSpecification-TableEntity-TableDataQuantity${entity.id}`"
                          >
                            {{ entity.quantity }}
                          </YTableTd>
                        </YTableRow>
                      </template>
                    </template>
                  </Draggable>
                </table>
              </YTableTd>
            </tr>
          </template>
        </template>
      </tbody>
    </table>
  </div>

  <ModalCbed
    :id="state.parametrs.cbedId"
    :data-testid="`ModalCbed`"
    :open="state.isShowCbedModal"
    @unmount-close="unmountCloseModal"
  />
  <ModalDetal
    :id="state.parametrs.detalId"
    :data-testid="`ModalDetal`"
    :open="state.isShowDetalModal"
    @unmount-close="unmountCloseModal"
  />
  <ModalMaterialInformation
    :id="state.parametrs.materialId"
    :data-testid="`ModalMaterialInformation`"
    :open="Boolean(state.parametrs.materialId)"
    @unmount-close="state.parametrs.materialId = null"
  />
</template>
<script setup lang="ts">
import { computed, onMounted, reactive, useTemplateRef, watch } from 'vue';
import { useProductionQueueDrag } from '@/components/ProductionTask/composables/use-production-queue-drag';
import type { IProductionQueueDragGroup } from '@/components/ProductionTask/interface/production-queue-drag';
import type {
  ISpecificationTableProps,
  ISpecificationTableEmit
} from '@/components/Specification/interfaces/interfaces';
import Draggable from 'vuedraggable';
import {
  specificationItemsType,
  TSpecificatuionItemsType
} from '@/extensions/interface/interface';
import ModalCbed from '@/components/CbEd/ModalCbed.vue';
import ModalMaterialInformation from '@/components/Materials/ModalMaterialInformation.vue';
import ModalDetal from '@/components/BaseDetal/ModalDetal.vue';
import DiscontinuedIcon from '@/UI/DiscontinuedIcon.vue';
import useSpecification from '@/api/specification';
import { getSpecificationRowOffsets } from '@/extensions/items/table-specification-items';
import { mergeAttributes } from '@/utils';
import { ActionEntityTypes, ModelEdizm } from '@pksep/zod-shared';
import AlertTriangle from '@/UI/AlertTriangle.vue';
import { useEdizmStore } from '@/stores/edizm';
import { storeToRefs } from 'pinia';
import useTransate from '@/extensions/use-translate';
import { useCatalogEntityPermissions } from '@/extensions/use-catalog-entity-permissions';

const emits = defineEmits<ISpecificationTableEmit>();
const { $tt } = useTransate();
const { canViewCatalogEntity, getCatalogEntityViewPermission } =
  useCatalogEntityPermissions();
const edizmStore = useEdizmStore();
const { fetchGetAttributesFromIds } = useSpecification();

const { allTypeEdizm } = storeToRefs(edizmStore);

const props = withDefaults(defineProps<ISpecificationTableProps>(), {
  tableSpecification: () => [],
  disabled: true
});

const dragScroll = useTemplateRef<HTMLElement>('dragScroll');

// Разделы изолированы pull/put; ссылка группы не меняется при их обновлении.
const productionQueueDragGroup: IProductionQueueDragGroup = {
  name: 'entities',
  pull: false,
  put: false
};

const { productionQueueDragOptions, startQueueDrag, stopQueueDrag } =
  useProductionQueueDrag(
    () => dragScroll.value,
    () => !props.disabled
  );

const state = reactive<{
  tableSpecification: specificationItemsType[];
  parametrs: {
    materialId: number | null;
    detalId: number | null;
    cbedId: number | null;
  };
  isShowCbedModal: boolean;
  isShowDetalModal: boolean;
  units: ModelEdizm[];
}>({
  tableSpecification: [],
  parametrs: {
    materialId: null,
    detalId: null,
    cbedId: null
  },
  isShowCbedModal: false,
  isShowDetalModal: false,
  units: []
});

/** Считает количество строк перед каждым разделом сквозной нумерации. */
const sectionRowOffsets = computed((): number[] =>
  props.continuousNumbering
    ? getSpecificationRowOffsets(state.tableSpecification)
    : []
);

const unmountCloseModal = (): void => {
  state.isShowCbedModal = false;
  state.isShowDetalModal = false;
};

/** Краткая карточка требует просмотра соответствующей базы. */
const clickFn = (type: TSpecificatuionItemsType, id: number): void => {
  if (!canViewCatalogEntity(type)) return;
  switch (type) {
    case ActionEntityTypes.cbed:
      state.parametrs.cbedId = id;
      state.isShowCbedModal = true;
      break;

    case ActionEntityTypes.detal:
      state.parametrs.detalId = id;
      state.isShowDetalModal = true;
      break;

    case ActionEntityTypes.material:
      state.parametrs.materialId = id;
      break;
  }
};

const unmountChangeDraggable = (): void => {
  emits('unmount-draggable', state.tableSpecification);
};

const getUnitShortName = (id: number): string => {
  const unit = state.units.find(item => item.id === id);

  if (!unit) return 'шт';

  return $tt('unitDefignation', unit.short_name);
};

watch(
  () => JSON.stringify(props.tableSpecification),
  async () => {
    state.tableSpecification = props.tableSpecification;

    // Состав заказа доступен независимо от дополнительных атрибутов его баз.
    const cbedIds = canViewCatalogEntity(ActionEntityTypes.cbed)
      ? state.tableSpecification[0]?.entities.map(item => item.id) || []
      : [];
    const detalIds = canViewCatalogEntity(ActionEntityTypes.detal)
      ? state.tableSpecification[1]?.entities.map(item => item.id) || []
      : [];
    if (cbedIds.length || detalIds.length) {
      const attributes = await fetchGetAttributesFromIds({
        cbedIds,
        detalIds,
        materialIds: [],
        attributes: ['id', 'discontinued', 'attention', 'description']
      });

      state.tableSpecification[0].entities = mergeAttributes(
        state.tableSpecification[0]?.entities || [],
        attributes.cbeds
      );
      if (state.tableSpecification[1]) {
        state.tableSpecification[1].entities = mergeAttributes(
          state.tableSpecification[1]?.entities || [],
          attributes.detals
        );
      }
    }
  },
  { immediate: true }
);

onMounted(async () => {
  await edizmStore.getAllTypeEdizm();
  state.units =
    allTypeEdizm.value.find(item => item.name === 'Quantitative units')
      ?.edizm || [];
});
</script>

<style scoped>
.table-specification__-th {
  font-weight: bold;
  padding: 14.5px 0 !important;
  font-size: 16px;

  color: var(--text-brand);
  transition: all 0.2s ease;

  &:hover {
    background-color: var(--surface-overlay);
  }
}

.table-specification__th {
  height: 40px;
}

.table-specification__td {
  height: 40px;
  --td-vertical-padding: 2px;
  --td-horizontal-padding: 5px;
}

.table-specification.production-queue-drag-enabled {
  max-height: calc(100dvh - 260px);
  overflow: auto;
}

.table-specification.production-queue-drag-enabled > table > thead {
  position: sticky;
  top: 0;
  z-index: 1;
  background: var(--surface-overlay);
}

div.table-yui-kit__border {
  --margin-bottom: 0px;
  width: var(--width, inherit);
}

table.table-yui-kit {
  border: initial;
  margin-top: 0;
  font-size: 14px;
  width: 100%;
  table-layout: fixed;
  background-color: var(--surface-overlay);
}

table.table-yui-kit td {
  transition: all 0.2s ease;
  border: none;
  border-left: 0.5px solid var(--border-table);
  border-top: 0.5px solid var(--border-table);
}

.table-specification table.table-yui-kit td:first-child {
  border-left: none;
}

.draggable-table tr:first-child td {
  border-top: none;
}

.draggable-table tr:last-child td {
  border-bottom: none;
}

td.table-specification__td_text-start {
  text-align: start;
}

table.draggable-table {
  width: 100%;
  border: 0;
  font-size: inherit;
}

.accessory {
  position: relative;
}

td.draggable-table__td {
  padding: 0;
  border: 0;
}

td {
  overflow-wrap: anywhere;
}
</style>
