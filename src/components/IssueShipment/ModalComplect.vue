<template>
  <ModalRight
    v-bind="props"
    class="order-complectation"
    data-tour-id="ModalComplect-ShipmentWindow"
    width="758px"
    @close="closeModal"
    @unmount-support="startThisTour"
  >
    <template #title
      >Комплектация заказа {{ props.shipments?.number_order }}</template
    >
    <div id="komplect">
      <div :data-testid="props.dataTestid">
        <div v-if="state.komplect.length">
          <YTable
            data-testid="ModalKomplect-Komplect-Table"
            data-tour-id="ModalComplect-ShipmentTable"
          >
            <template #colspan>
              <col style="width: 50px" />
              <col style="width: 115px" />
              <col style="width: 300px" />
              <col />
            </template>
            <template #head>
              <YHeadTableRowNew
                class="order-complectation__table-header"
                data-testid="ModalKomplect-TableHead-Row"
              >
                <YTableTh
                  data-excel-column="number"
                  data-testid="ModalKomplect-TableHead-Number"
                  data-tour-id="ModalComplect-Column-Number"
                  :class="{ 'selected-th': selectedExcelColumns.has('number') }"
                  >№</YTableTh
                >
                <YTableTh
                  v-if="props.change_complect || props.is_change_komplit"
                  data-testid="ModalKomplect-TableHead-Action"
                  data-tour-id="ModalComplect-Column-Remove"
                >
                  <unicon
                    data-testid="ModalKomplect-TableHead-ActionIcon"
                    fill="#ee0942d0"
                    name="glass-tea"
                    width="20"
                  />
                </YTableTh>
                <YTableTh
                  data-excel-column="designation"
                  data-testid="ModalKomplect-TableHead-Designation"
                  data-tour-id="ModalComplect-Column-Designation"
                  :class="{
                    'selected-th': selectedExcelColumns.has('designation')
                  }"
                >
                  Обозначение
                </YTableTh>
                <YTableTh
                  data-excel-column="name"
                  data-testid="ModalKomplect-TableHead-Name"
                  data-tour-id="ModalComplect-Column-Name"
                  :class="{ 'selected-th': selectedExcelColumns.has('name') }"
                  >Наименование</YTableTh
                >
                <YTableTh
                  data-excel-column="quantity"
                  data-testid="ModalKomplect-TableHead-Quantity"
                  data-tour-id="ModalComplect-Column-Quantity"
                  :class="{
                    'selected-th': selectedExcelColumns.has('quantity')
                  }"
                  >Кол-во</YTableTh
                >
              </YHeadTableRowNew>
            </template>
            <template #body>
              <YTableRowNew
                v-for="(izd, inx) of state.komplect"
                :key="izd.id"
                class="td-row"
                :data-testid="`ModalKomplect-TableBody-row-${izd.id}`"
              >
                <YTableTd
                  class="center"
                  :data-testid="`ModalKomplect-TableBody-row-number-${izd.id}`"
                >
                  {{ inx + 1 }}
                </YTableTd>
                <YTableTd
                  v-if="props.change_complect || props.is_change_komplit"
                  :data-testid="`ModalKomplect-TableBody-row-action-${izd.id}`"
                >
                  <div
                    class="center_block checkbox_parent"
                    data-testid="ModalKomplect-TableBody-RowActionCheckbox"
                    style="border: none; border-bottom: 1px solid #e4e4e4ce"
                  >
                    <p
                      class="checkbox_block_del"
                      :data-testid="`ModalKomplect-TableBody-RowActionCheckboxDelete${izd.id}`"
                      @click="delitComplect(izd)"
                    ></p>
                  </div>
                </YTableTd>
                <YTableTd
                  style="width: 10%"
                  :data-testid="`ModalKomplect-TableBody-row-Designation${izd.id}`"
                  @click="openModal(izd.id, izd.type)"
                >
                  {{ izd.designation }}
                </YTableTd>
                <YTableTd
                  style="width: 99%"
                  :data-testid="`ModalKomplect-TableBody-RowName${izd.id}`"
                  @click="openModal(izd.id, izd.type)"
                >
                  {{ izd.name }}
                  <AlertTriangle
                    v-if="izd?.attention"
                    :text="izd?.description"
                  />
                  <DiscontinuedIcon v-if="izd.discontinued" />
                </YTableTd>
                <YTableTd
                  class="center"
                  :data-testid="`ModalKomplect-TableBody-RowQuantity${izd.id}`"
                >
                  <input
                    v-if="props.change_complect || props.is_change_komplit"
                    v-model="izd.quantity"
                    min="1"
                    style="width: 35px"
                    type="number"
                    :data-testid="`ModalKomplect-TableBody-RowQuantityInput${izd.id}`"
                    @change="e => changeKolIzd(inx, e.target)"
                  />
                  <span
                    v-else
                    :data-testid="`ModalKomplect-TableBody-RowQuantitySpan${izd.id}`"
                    >{{ izd.quantity }}</span
                  >
                </YTableTd>
              </YTableRowNew>
            </template>
          </YTable>
        </div>
        <strong v-else data-testid="ModalKomplect-NoCompletation"
          >Комплектация отсутствует</strong
        >
      </div>
    </div>
    <template v-if="state.komplect.length" #bottom>
      <div
        class="order-complectation__actions"
        data-testid="ModalKomplect-Button-Control"
      >
        <HtmlTablePrintControl
          button-size="medium"
          class="no-print"
          data-testid="ModalKomplect-Button-Print"
          print-target="#komplect"
          selection-key="components/IssueShipment/ModalComplect:print"
          right-modal
          :column-definitions="excelColumnDefinitions"
          :data-tour-id="canPrintOrExport ? 'ModalComplect-Print' : undefined"
          :disabled="!canPrintOrExport"
          :print-action="printComplit"
        />

        <TableExcelExportControl
          button-size="medium"
          button-type="outline"
          disabled-reason="Экспорт доступен для сохранённой комплектации без редактирования"
          selection-key="components/IssueShipment/ModalComplect:excel"
          right-modal
          :column-definitions="excelColumnDefinitions"
          :create-request="createExcelRequest"
          :data-testid="`${props.dataTestid || 'ModalKomplect'}-ExcelExport`"
          :data-tour-id="canPrintOrExport ? 'ModalComplect-Excel' : undefined"
          :disabled="!canPrintOrExport"
          @selection-change="selectedExcelColumns = $event"
        />
      </div>
    </template>
    <ModalDetal
      :id="state.parametrsDetal"
      :data-testid="`ModalKomplect-Modal-Detal${state.parametrsDetal}`"
      :open="state.isShowDetalModal"
      @unmount-close="unmountCloseModal"
    />
    <ModalCbed
      :id="state.parametrsCbed"
      :data-testid="`ModalKomplect-Modal-Cbed${state.parametrsCbed}`"
      :open="state.isShowCbedModal"
      @unmount-close="unmountCloseModal"
    />
  </ModalRight>
</template>
<script setup lang="ts">
import HtmlTablePrintControl from '@/components/ExcelExport/HtmlTablePrintControl.vue';
/**
 * [TemplateDiscovery]:
 * /assembly Сборка далее модальное окно ShipmentsModal
 * [DiscoveryConditions]:
 * Кликнул на ячейку "иконка крестик" в колонке Комплектация/особенности заказа
 */

import ModalCbed from '@/components/CbEd/ModalCbed.vue';
import ModalDetal from '@/components/BaseDetal/ModalDetal.vue';
import { computed, reactive, ref, watchEffect } from 'vue';
import { IModalKomplectProps } from '@/components/IssueShipment/interfaces/interfaces';
import { useShipmentStore } from '@/stores/shipments';
import { IzdType, organiseListToFormat } from '@pksep/zod-shared';
import DiscontinuedIcon from '@/UI/DiscontinuedIcon.vue';
import ModalRight from '@/UI/ModalRight.vue';
import { printTableSafely } from '@/utils/print/print-html-safely';
import TableExcelExportControl from '@/components/ExcelExport/TableExcelExportControl.vue';
import {
  CreateShipmentSpecificationExcelExportSchema,
  ExcelExportReportType,
  getShipmentSpecificationExcelColumnDefinitions
} from '@pksep/zod-shared';
import AlertTriangle from '@/UI/AlertTriangle.vue';
import { useTour } from '@/extensions/use-tour';
import { modalComplectTour } from './modal-complect.tour';

const { startThisTour } = useTour(
  'modal-issue-shipment-complect-tour',
  modalComplectTour
);
const shipmentStore = useShipmentStore();

const emit = defineEmits(['close']);
const props = withDefaults(defineProps<IModalKomplectProps>(), {});

/** Разрешает печать и экспорт сохранённой комплектации в режиме просмотра. */
const canPrintOrExport = computed<boolean>(
  () =>
    Boolean(props.shipmentId) &&
    !props.change_complect &&
    !props.is_change_komplit
);

const state = reactive({
  komplect: [],
  parametrsCbed: null,
  isShowCbedModal: false,
  isShowDetalModal: false,
  parametrsDetal: null
});

const unmountCloseModal = (): void => {
  state.isShowCbedModal = false;
  state.isShowDetalModal = false;
};

const printComplit = async (
  columnSelection: ReadonlySet<string>
): Promise<void> => {
  await printTableSafely({
    columnSelection,
    printable: 'komplect',
    type: 'html',
    targetStyles: ['*'],
    documentTitle: 'Комплектация заказа',
    font_size: '10pt',
    style: `
      @media print {
        #komplect {
          max-width: 100% !important;
        }
      }
    `
  });
};

const selectedExcelColumns = ref<Set<string>>(new Set());
const excelColumnDefinitions =
  getShipmentSpecificationExcelColumnDefinitions(true);
const createExcelRequest = (columns: string[]) =>
  CreateShipmentSpecificationExcelExportSchema.parse({
    reportType: ExcelExportReportType.shipmentSpecification,
    columns,
    filters: { shipmentId: props.shipmentId, legacy: true }
  });

const openModal = (id, type) => {
  if (type === IzdType.cbed) {
    if (id) {
      state.parametrsCbed = id;
      state.isShowCbedModal = true;
    }
  }
  if (type === IzdType.detal) {
    if (id) {
      state.parametrsDetal = id;
      state.isShowDetalModal = true;
    }
  }
};

const delitComplect = entity => {
  state.komplect =
    state.komplect ||
    [].filter(el => el.entity.id != entity.entity.id && el.type == entity.type);
};

const changeKolIzd = (inx, el) => {
  state.komplect[inx].kol = Number(el.value);
};

const closeModal = () => {
  emit('close');
};

watchEffect(async () => {
  if (!props.shipmentId) {
    closeModal();
    return;
  }
  const result: any = await shipmentStore.fetchAllShipmentsById(
    props.shipmentId
  );

  if (props.change_complect) return (state.komplect = props.change_complect);

  try {
    state.komplect = organiseListToFormat({
      quantity: result.kol,
      listCbed: result.product?.listCbed || [],
      listDetal: result.product?.listDetal || []
    });
  } catch (e) {
    console.error(e);
    return closeModal();
  }
});
</script>

<style scoped>
textarea {
  width: 99%;
}

.order-complectation
  > :deep(.modal-yui-kit__modal-content > .modal-right__content) {
  min-height: 100dvh;
}

.order-complectation__actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

@media screen {
  .order-complectation__table-header {
    height: 44px;
  }

  .td-row {
    height: 40px;
  }
}
</style>
