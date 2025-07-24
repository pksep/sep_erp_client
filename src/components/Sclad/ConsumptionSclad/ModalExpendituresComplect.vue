<template>
  <ModalRight
    v-bind="props"
    width="758px"
    :loader="state.loader"
    class="modal-expenditures-complect"
    @close="unmountClose"
  >
    <template #title>Расход со склада, заказ</template>

    <template #default>
      <BaseAccordion class="modal-expenditures-complect__accordion">
        <template #title>Сборки</template>

        <template #default>
          <ExpendituresComplectationTable
            v-if="state.cbeds.length"
            :items="state.cbeds"
            class="modal-expenditures-complect__table"
          />

          <div
            v-else
            class="modal-expenditures-complect__empty"
            data-testId="ModalExpendtituresComplect-Empty"
          >
            <span
              class="modal-expenditures-complect__attention"
              data-testId="ModalExpendtituresComplect-Span"
              >*</span
            >Здесь пока что ничего нет
          </div>
        </template>
      </BaseAccordion>

      <BaseAccordion class="modal-expenditures-complect__accordion">
        <template #title>Детали</template>

        <template #default>
          <ExpendituresComplectationTable
            v-if="state.datals.length"
            :items="state.datals"
            class="modal-expenditures-complect__table"
          />

          <div
            v-else
            class="modal-expenditures-complect__empty"
            data-testId="ModalExpendtituresComplect-Empty"
          >
            <span
              class="modal-expenditures-complect__attention"
              data-testId="ModalExpendtituresComplect-Span"
              >*</span
            >Здесь пока что ничего нет
          </div>
        </template>
      </BaseAccordion>

      <BaseAccordion class="modal-expenditures-complect__accordion">
        <template #title>Материалы</template>

        <template #default>
          <ExpendituresComplectationTable
            v-if="state.materials.length"
            :items="state.materials"
            class="modal-expenditures-complect__table"
          />

          <div
            v-else
            class="modal-expenditures-complect__empty"
            data-testId="ModalExpendtituresComplect-Empty"
          >
            <span
              class="modal-expenditures-complect__attention"
              data-testId="ModalExpendtituresComplect-Span"
              >*</span
            >Здесь пока что ничего нет
          </div>
        </template>
      </BaseAccordion>
    </template>
  </ModalRight>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /consumptionsclad Расход со склада
 * [DiscoveryConditions]:
 * Кликнул на иконку плюса  "Комплектация"
 */

import { reactive, watch } from 'vue';
import ModalRight from '@/UI/ModalRight.vue';
import {
  IExpendituresComplectationItem,
  IModalExpendituresComplect
} from '@/components/Sclad/ConsumptionSclad/interfaces/interfaces';
import { IYModalEmit } from '@/UI/interfaces/interfaces';
import BaseAccordion from '@/UI/Accordion/BaseAccordion.vue';
import ExpendituresComplectationTable from '@/components/Sclad/ConsumptionSclad/ExpendituresComplectationTable.vue';
import {
  EntityCommonSpecificationArray,
  ModelCbed,
  ModelDetal,
  ModelProduct,
  PositionItemType
} from '@sep-erp-server/zod-shared';
import { useProductStore } from '@/stores/product';
import { useCbedStore } from '@/stores/cbed';
import { useDetalStore } from '@/stores/detal';

const productStore = useProductStore();
const cbedStore = useCbedStore();
const detalStore = useDetalStore();

const props = defineProps<IModalExpendituresComplect>();
const emit = defineEmits<IYModalEmit>();

const state = reactive<{
  loader: boolean;
  materials: IExpendituresComplectationItem[];
  datals: IExpendituresComplectationItem[];
  cbeds: IExpendituresComplectationItem[];
}>({
  loader: false,
  materials: [],
  cbeds: [],
  datals: []
});

const unmountClose = (): void => emit('unmount-close');

const init = async (): Promise<void> => {
  if (!props.entityId || !props.entityType) return;
  state.loader = true;

  let detal: ModelDetal | null = null;
  let cbed: ModelCbed | null = null;
  let product: ModelProduct | null = null;

  switch (props.entityType) {
    case PositionItemType.detal:
      {
        detal = await detalStore.getOneDetal({
          id: props.entityId,
          modelsInclude: []
        });
      }
      break;
    case PositionItemType.cbed:
      {
        cbed = await cbedStore.getOneCbEdById({ id: props.entityId });
      }
      break;
    case PositionItemType.product:
      {
        product = await productStore.getAllProductById({
          id: props.entityId,
          modelsInclude: []
        });
      }
      break;
  }

  const cbedList: EntityCommonSpecificationArray =
    product?.listCbed || cbed?.listCbed || [];
  const detalList: EntityCommonSpecificationArray =
    product?.listDetal || cbed?.listDetal || [];
  const materialList: EntityCommonSpecificationArray =
    detal?.materialList || product?.materialList || cbed?.materialList || [];

  state.cbeds = getComplectationItems(cbedList);
  state.datals = getComplectationItems(detalList);
  state.materials = getComplectationItems(materialList);

  state.loader = false;
};

const getComplectationItems = (
  list: EntityCommonSpecificationArray
): IExpendituresComplectationItem[] =>
  list.map(item => ({
    count: item.quantity,
    designation: item.designation,
    name: item.name,
    price: 0
  }));

watch(
  () => props.open,
  () => {
    if (props.open) {
      init();
    }
  },
  {
    immediate: true
  }
);
</script>

<style scoped>
.modal-expenditures-complect {
}
.modal-expenditures-complect__accordion {
}

.modal-expenditures-complect__table {
}

.modal-expenditures-complect__empty {
  color: var(--black3);
  font-size: 14px;
}

.modal-expenditures-complect__attention {
  color: var(--red6);
}
</style>
