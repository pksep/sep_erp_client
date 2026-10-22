<template>
  <ModalRight
    class="short-information__modal right-menu-modal modal-yui-kit shipment-short-information"
    data-tour-id="ModalShipmentComplect-Main"
    :data-testid="props.dataTestid"
    :is-error="state.isFetchError"
    :loader="state.loader"
    :open="state.openModal"
    @unmount-close="closeModal"
    @unmount-refresh="init"
    @unmount-support="startThisTour"
  >
    <div :data-testid="`${props.dataTestid}-WrapperComplect1`">
      <div :data-testid="`${props.dataTestid}-WrapperComplect2`">
        <h3 :data-testid="`${props.dataTestid}-Complectation-Title`">
          Комплектация заказа {{ props.shipment.number_order }}
        </h3>

        <YButton
          v-permission-disabled="PRODUCTS_VIEW_PERMISSION"
          class="specification__btns-full"
          data-tour-id="ModalShipmentComplect-Button-PolnayaSpecifikaciya-1"
          size="small"
          type="outline"
          :data-testid="`${props.dataTestid}-Complectation-FullSpecification`"
          @click="openModalComplect"
        >
          Полная спецификация
        </YButton>
        <div
          id="table"
          :data-testid="`${props.dataTestid}-Complectation-TableModal`"
        >
          <TableSpecification
            ref="refTableSpecification"
            :data-testid="`${props.dataTestid}-TableSpecification`"
            :selected-columns="selectedExcelColumns"
            :table-specification="state.tableSpecification"
            :type="ActionEntityTypes.cbed"
          />
        </div>
      </div>
    </div>
    <template #bottom>
      <div class="shipment-short-information__buttons">
        <HtmlTablePrintControl
          button-size="small"
          class="print-btn"
          data-tour-id="ModalShipmentComplect-Button-Pechat-2"
          print-target="#table"
          selection-key="components/IssueShipment/ModalShipmentComplect:print"
          right-modal
          :column-definitions="
            ShipmentSpecificationExcelExportColumnDefinitions
          "
          :data-testid="`${props.dataTestid}-PrintComplit`"
          :disabled="state.loader || state.isFetchError || !props.shipment?.id"
          :print-action="printComplit"
        />

        <TableExcelExportControl
          button-size="medium"
          class="shipment-short-information__excel-button"
          disabled-reason="Сначала загрузите сохранённый заказ"
          selection-key="components/IssueShipment/ModalShipmentComplect:excel"
          right-modal
          :column-definitions="
            ShipmentSpecificationExcelExportColumnDefinitions
          "
          :create-request="createExcelRequest"
          :data-testid="`${props.dataTestid}-ExcelExport`"
          :disabled="state.loader || state.isFetchError || !props.shipment?.id"
          @selection-change="selectedExcelColumns = $event"
        />
      </div>
    </template>
    <ModalComplect
      v-if="state.showComplectModal"
      :id="props.shipment.productId"
      :data-testid="`${props.dataTestid}-ModalComplect`"
      :type="ActionEntityTypes.product"
      @unmount="state.showComplectModal = false"
    />
  </ModalRight>
</template>
<script setup lang="ts">
import HtmlTablePrintControl from '@/components/ExcelExport/HtmlTablePrintControl.vue';
import { useTour } from '@/extensions/use-tour';
import { modalShipmentComplectTour } from './modal-shipment-complect.tour';
/**
 * [TemplateDiscovery]:
 * /assembly Сборка далее модальное окно ShipmentsModal
 * [DiscoveryConditions]:
 * Кликнул на ячейку "иконка крестик" в колонке Комплектация/особенности заказа
 */

import { random } from 'lodash';
import { onMounted, reactive, ref } from 'vue';
import { IModalComplectProps } from '@/components/IssueShipment/interfaces/interfaces';
import { ActionEntityTypes } from '@pksep/zod-shared';
import TableSpecification from '@/components/Specification/TableSpecification.vue';
import { useSpecificationItems } from '@/extensions/items/table-specification-items';
import ModalComplect from '@/components/BaseProduct/ModalComplect.vue';
import { printTableSafely } from '@/utils/print/print-html-safely';
import TableExcelExportControl from '@/components/ExcelExport/TableExcelExportControl.vue';
import {
  CreateShipmentSpecificationExcelExportSchema,
  ExcelExportReportType,
  ShipmentSpecificationExcelExportColumnDefinitions
} from '@pksep/zod-shared';
import useShipments from '@/api/shipments';
import { usePermissionsStore } from '@/stores/permissions';
import {
  PRODUCTS_VIEW_PERMISSION,
  SHIPMENT_COMPLECTATION_VIEW_POLICY
} from '@/utils/permissions/permission-policies';
import ModalRight from '@/UI/ModalRight.vue';

const { fetchShipmentComplectation } = useShipments();
const permissionsStore = usePermissionsStore();
const emits = defineEmits(['close']);
const props = withDefaults(defineProps<IModalComplectProps>(), {
  dataTestid: 'ModalShipmentComplect'
});

const state = reactive({
  openModal: false,
  parametrs_cbed: null,
  cbedModalKey: random(1, 999),
  parametrs_detal: null,
  detalModalKey: random(1, 999),
  tableSpecification: [],
  showComplectModal: false,
  loader: false,
  isFetchError: false
});

/** Загружает состав конкретного заказа, не запрашивая полную карточку изделия. */
const init = async (): Promise<void> => {
  if (!permissionsStore.canRequirement(SHIPMENT_COMPLECTATION_VIEW_POLICY)) {
    closeModal();
    return;
  }
  state.openModal = true;
  state.isFetchError = false;
  state.loader = true;

  try {
    const shipment = await fetchShipmentComplectation(props.shipment.id);
    const product = shipment?.product;
    if (!product) {
      state.isFetchError = true;
      return;
    }
    state.tableSpecification = useSpecificationItems({
      entity: {
        cbed: product.listCbed,
        detal: product.listDetal,
        pokDet: product.listPokDet,
        material: product.materialList
      },
      kol: props.shipment?.kol || 1
    }).map(group => ({
      ...group,
      entities: group.entities.filter(item => item.quantity)
    }));
  } catch {
    // Глобальный перехватчик сообщает об ошибке; окно остаётся для повторной загрузки.
    state.isFetchError = true;
  } finally {
    state.loader = false;
  }
};

onMounted(init);

const printComplit = async (
  columnSelection: ReadonlySet<string>
): Promise<void> => {
  await printTableSafely({
    columnSelection,
    printable: 'table',
    type: 'html',
    targetStyles: ['*'],
    documentTitle: `Комплектация заказа ${props.shipment.product.articl}`,
    font_size: '10pt'
  });
};

const selectedExcelColumns = ref<Set<string>>(new Set());
const createExcelRequest = (columns: string[]) =>
  CreateShipmentSpecificationExcelExportSchema.parse({
    reportType: ExcelExportReportType.shipmentSpecification,
    columns,
    filters: { shipmentId: props.shipment.id }
  });

/** Полная спецификация по-прежнему требует просмотра базы изделий. */
const openModalComplect = (): void => {
  if (!permissionsStore.canRequirement(PRODUCTS_VIEW_PERMISSION)) return;
  state.showComplectModal = true;
};

const closeModal = () => {
  state.openModal = false;

  emits('close');
};
const { startThisTour } = useTour(
  'modal-shipment-complect-tour',
  modalShipmentComplectTour
);
</script>

<style scoped>
.right-menu-modal.modal-yui-kit.shipment-short-information {
  min-height: 100vh;
  width: 758px;

  h3 {
    font-weight: 700;
    font-size: 20px;
    line-height: 24.2px;
    margin: 0;
  }

  .specification__btns-full {
    width: 100%;
    margin-block: 15px;
    justify-content: center;
  }

  .shipment-short-information__buttons {
    display: flex;
    justify-content: flex-end;
    gap: 10px;
  }
}

.print-btn {
  height: 40px;
  padding-block: 5px;
}

:deep(.table-yui-kit thead.table-yui-kit__thead) {
  position: static;
}
</style>
