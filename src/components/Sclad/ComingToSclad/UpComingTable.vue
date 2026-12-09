<template>
  <YTable class="up-coming-table" :data-testid>
    <template #head>
      <YHeadTableRow class="up-coming-table__head-row">
        <YTableTh
          class="up-coming-table__th up-coming-table__th_designation"
          data-excel-column="designation"
          data-tour-id="UpComingTable-Column-Oboznachenie-1"
          :class="{ 'selected-th': props.selectedColumns?.has('designation') }"
        >
          Обозначение
        </YTableTh>

        <YTableTh
          class="up-coming-table__th up-coming-table__th_name"
          data-excel-column="name"
          data-tour-id="UpComingTable-Column-Naimenovanie-2"
          :class="{ 'selected-th': props.selectedColumns?.has('name') }"
        >
          Наименование
        </YTableTh>

        <YTableTh
          v-if="isProvider || isAssemble"
          class="up-coming-table__th up-coming-table__th_type"
          data-excel-column="type"
          data-tour-id="UpComingTable-Column-Tip-3"
          :class="{
            'up-coming-table__th_type-wide': isProvider,
            'selected-th': props.selectedColumns?.has('type')
          }"
        >
          Тип
        </YTableTh>

        <YTableTh
          v-if="isProvider"
          class="up-coming-table__th up-coming-table__th_ez"
          data-excel-column="unit"
          data-tour-id="UpComingTable-Column-Ei-4"
          :class="{ 'selected-th': props.selectedColumns?.has('unit') }"
        >
          ЕИ
        </YTableTh>

        <YTableTh
          class="up-coming-table__th up-coming-table__th_count"
          data-excel-column="quantity"
          data-tour-id="UpComingTable-Column-KolVo-5"
          :class="{ 'selected-th': props.selectedColumns?.has('quantity') }"
        >
          Кол-во
        </YTableTh>

        <YTableTh
          v-if="isProvider"
          class="up-coming-table__th up-coming-table__th_note"
          data-excel-column="description"
          data-tour-id="UpComingTable-Column-Primechanie-6"
          :class="{ 'selected-th': props.selectedColumns?.has('description') }"
        >
          Примечание
        </YTableTh>

        <YTableTh
          v-if="isProvider"
          class="up-coming-table__th up-coming-table__th_sum"
          data-excel-column="sum"
          data-tour-id="UpComingTable-Column-Summa-7"
          :class="{ 'selected-th': props.selectedColumns?.has('sum') }"
        >
          Сумма
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #body>
      <YTableRow
        v-for="product in items"
        :key="product.id"
        class="up-coming-table__row"
        @dblclick="handleDblclick(product)"
      >
        <!-- Обозначение -->
        <YTableTd class="up-coming-table__td">
          {{ product.designation || '-' }}
        </YTableTd>

        <!-- Наименование -->
        <YTableTd class="up-coming-table__td">
          <TableNameCell
            :attention="product.attention"
            :description="product.description"
            :discontinued="product.discontionued"
            :is-link="false"
          >
            {{ product.name }}
          </TableNameCell>
        </YTableTd>

        <!-- Тип -->
        <YTableTd v-if="isProvider || isAssemble" class="up-coming-table__td">
          <div class="up-coming-table__wrapper">
            <YBadges
              class="up-coming-table__badges"
              type="contrast-blue"
              disabled
              :text="
                $t(
                  isAssemble
                    ? `entityType.${product.entity_type}`
                    : `recources.${product.entity_type}`
                )
              "
            />
          </div>
        </YTableTd>

        <!-- ЕИ -->
        <YTableTd v-if="isProvider" class="up-coming-table__td center">
          {{
            product?.ez?.short_name
              ? $t(`unitDefignation.${product.ez.short_name}`)
              : 'шт'
          }}
        </YTableTd>

        <!-- Кол-во -->
        <YTableTd class="up-coming-table__td center">
          {{ product.quantity }}
        </YTableTd>

        <!-- Примечание -->
        <YTableTd v-if="isProvider" class="up-coming-table__td">
          {{ product.description || '-' }}
        </YTableTd>

        <!-- Сумма -->
        <YTableTd v-if="isProvider" class="up-coming-table__td center">
          {{ product.sum }}
        </YTableTd>
      </YTableRow>

      <YTableRow
        v-if="isProvider"
        class="up-coming-table__row up-coming-table__row_total"
      >
        <YTableTd class="up-coming-table__td up-coming-table__sum" colspan="7">
          Общая сумма: {{ totalSum }}
        </YTableTd>
      </YTableRow>

      <Teleport to="body">
        <ModalDetal
          :id="state.selectedId"
          :open="state.isShowDetalModal"
          @unmount-close="unmountCloseModal"
        />

        <ModalCbed
          :id="state.selectedId"
          :open="state.isShowCbedModal"
          @unmount-close="unmountCloseModal"
        />

        <ModalProduct
          :id="state.selectedId"
          :open="state.isShowProductModal"
          @unmount-close="unmountCloseModal"
        />

        <ModalMaterialInformation
          :id="state.selectedId"
          :open="state.isShowMatertialModal"
          @unmount-close="unmountCloseModal"
        />
      </Teleport>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import ModalDetal from '@/components/BaseDetal/ModalDetal.vue';
import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';
import ModalCbed from '@/components/CbEd/ModalCbed.vue';
import ModalMaterialInformation from '@/components/Materials/ModalMaterialInformation.vue';
import { IUpComingTableProps } from '@/components/Sclad/ComingToSclad/interfaces/interfaces';
import TableNameCell from '@/UI/Table/TableNameCell.vue';
import {
  ModelWaybillProduct,
  PositionItemType,
  WaybilTypeComingEnums
} from '@pksep/zod-shared';
import { computed, reactive } from 'vue';

defineOptions({
  name: 'UpComingTable'
});

const props = withDefaults(defineProps<IUpComingTableProps>(), {
  type: WaybilTypeComingEnums.metal
});

const items = computed(() =>
  props.items.map(item => {
    const name =
      item?.cbed?.name ||
      item?.product?.name ||
      item?.detal?.name ||
      item?.tools?.name ||
      item?.instrument?.name ||
      item?.inventary?.name ||
      item?.equipment?.name ||
      item?.material?.name ||
      '';

    const designation =
      item?.cbed?.designation ||
      item?.product?.designation ||
      item?.detal?.designation ||
      '-';

    const attention =
      item?.detal?.attention ||
      item?.product?.attention ||
      item?.cbed?.attention ||
      item?.equipment?.attention ||
      item?.material?.attention ||
      false;

    const discontionued =
      item?.detal?.discontinued ||
      item?.product?.discontinued ||
      item?.cbed?.discontinued ||
      false;

    const description =
      item?.detal?.description ||
      item?.product?.description ||
      item?.cbed?.description ||
      item?.equipment?.description ||
      item?.material?.description ||
      item?.inventary?.description ||
      item?.tools?.description ||
      item?.instrument?.description ||
      '';

    return {
      ...item,
      name,
      designation,
      attention,
      discontionued,
      description
    };
  })
);

const totalSum = computed(() =>
  props.items.reduce((sum, item) => sum + item.sum, 0)
);

const isProvider = computed<boolean>(
  () => props.type === WaybilTypeComingEnums.provider
);
const isAssemble = computed<boolean>(
  () => props.type === WaybilTypeComingEnums.cbed
);

const state = reactive<{
  isShowCbedModal: boolean;
  isShowProductModal: boolean;
  isShowDetalModal: boolean;
  isShowMatertialModal: boolean;
  selectedId: number | null;
}>({
  isShowCbedModal: false,
  isShowDetalModal: false,
  isShowProductModal: false,
  isShowMatertialModal: false,
  selectedId: null
});

/**
 * Закрытие модальных окон
 */
const unmountCloseModal = (): void => {
  state.isShowCbedModal = false;
  state.isShowDetalModal = false;
  state.isShowProductModal = false;
  state.isShowMatertialModal = false;
  state.selectedId = null;
};

/**
 * Открываем моадльное окно в зависимости от переданной сущности
 * @param {ModelWaybillProduct} product
 */

const handleDblclick = (product: ModelWaybillProduct): void => {
  switch (product.entity_type) {
    case PositionItemType.detal:
      if (product.detal_id) {
        state.selectedId = product.detal_id;
        state.isShowDetalModal = true;
      }
      break;

    case PositionItemType.cbed:
      if (product.cbed_id) {
        state.selectedId = product.cbed_id;
        state.isShowCbedModal = true;
      }
      break;

    case PositionItemType.product:
      if (product.product_id) {
        state.selectedId = product.product_id;
        state.isShowProductModal = true;
      }
      break;

    case PositionItemType.material:
      if (product.material_id) {
        state.selectedId = product.material_id;
        state.isShowMatertialModal = true;
      }
      break;

    default:
      state.selectedId = null;
      break;
  }
};
</script>

<style scoped>
.up-coming-table {
  color: var(--text-primary);
}

.up-coming-table__th {
  height: 66px;
}

.up-coming-table__row_total {
  position: sticky;
  bottom: 0;
  background-color: var(--surface-overlay);
}
.up-coming-table__th,
.up-coming-table__td {
  hyphens: auto;
}

.up-coming-table__td {
  height: 40px;
}

.up-coming-table__sum {
  height: 30px;
}

.up-coming-table__td {
  overflow-wrap: anywhere;
}

.up-coming-table__th_designation {
  width: 140px;
}

.up-coming-table__th_name {
  width: clamp(310px, 100%, 670px);
}

.up-coming-table__th_ez {
  width: 70px;
}
.up-coming-table__th_sum {
  width: 80px;
}

.up-coming-table__th_type {
  width: 50px;
}

.up-coming-table__th_type-wide {
  width: 110px;
}

.up-coming-table__th_count {
  width: 70px;
}

.up-coming-table__th_note {
  width: 120px;
}

.up-coming-table__name-wrapper {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 5px;
}

.up-coming-table__wrapper {
  display: flex;
  justify-content: center;
}

.up-coming-table__icons {
  display: flex;
}
</style>
