<template>
  <YTableNew class="up-coming-table" :data-testid>
    <template #head>
      <YHeadTableRowNew class="up-coming-table__head-row">
        <YTableTh class="up-coming-table__th up-coming-table__th_designation">
          Обозначение
        </YTableTh>

        <YTableTh
          class="up-coming-table__th up-coming-table__th_name"
          :class="{
            'up-coming-table__th_name-assemble': isAssemble,
            'up-coming-table__th_name-metalloworking': isMetalloworking
          }"
        >
          Наименование
        </YTableTh>

        <YTableTh
          v-if="isProvider || isAssemble"
          class="up-coming-table__th up-coming-table__th_type"
          :class="{ 'up-coming-table__th_type-wide': isProvider }"
        >
          Тип
        </YTableTh>

        <YTableTh
          v-if="isProvider"
          class="up-coming-table__th up-coming-table__th_ez"
        >
          ЕИ
        </YTableTh>

        <YTableTh class="up-coming-table__th up-coming-table__th_count">
          Кол-во
        </YTableTh>

        <YTableTh
          v-if="isProvider"
          class="up-coming-table__th up-coming-table__th_note"
        >
          Примечание
        </YTableTh>

        <YTableTh
          v-if="isProvider"
          class="up-coming-table__th up-coming-table__th_sum"
        >
          Сумма
        </YTableTh>
      </YHeadTableRowNew>
    </template>

    <template #body>
      <YTableRowNew
        v-for="product in items"
        :key="product.id"
        class="up-coming-table__row"
        @dblclick="handleDblclick(product)"
      >
        <!-- Обозначение -->
        <YTableTd class="up-coming-table__td">
          {{ product.art || '-' }}
        </YTableTd>

        <!-- Наименование -->
        <YTableTd class="up-coming-table__td">
          {{ product.name }}
        </YTableTd>

        <!-- Тип -->
        <YTableTd
          v-if="isProvider || isAssemble"
          class="up-coming-table__td up-coming-table__td_center"
        >
          <YBadges
            class="up-coming-table__badges"
            disabled
            type="contrast-blue"
            :text="
              $t(
                isAssemble
                  ? $t(`entityType.${product.type}`)
                  : `recources.${product.type}`
              )
            "
          />
        </YTableTd>

        <!-- ЕИ -->
        <YTableTd
          v-if="isProvider"
          class="up-coming-table__td up-coming-table__td_center"
        >
          {{ product.ez || '-' }}
        </YTableTd>

        <!-- Кол-во -->
        <YTableTd class="up-coming-table__td up-coming-table__td_center">
          {{ product.kol }}
        </YTableTd>

        <!-- Примечание -->
        <YTableTd v-if="isProvider" class="up-coming-table__td">
          {{ product.description || '-' }}
        </YTableTd>

        <!-- Сумма -->
        <YTableTd
          v-if="isProvider"
          class="up-coming-table__td up-coming-table__td_center"
        >
          {{ product.sum }}
        </YTableTd>
      </YTableRowNew>

      <YTableRowNew
        v-if="isProvider"
        class="up-coming-table__row up-coming-table__row_total"
      >
        <YTableTd
          class="up-coming-table__td up-coming-table__td_center"
          colspan="7"
        >
          Общая сумма: {{ totalSum }}
        </YTableTd>
      </YTableRowNew>

      <Teleport to="body">
        <ModalDetal
          v-if="state.isShowDetalModal"
          :id="state.selectedId"
          @unmount="unmountCloseModal"
        />

        <ModalCbed
          v-if="state.isShowCbedModal"
          :id="state.selectedId"
          @unmount="unmountCloseModal"
        />

        <ModalProduct
          v-if="state.isShowProductModal"
          :id="state.selectedId"
          @unmount="unmountCloseModal"
        />

        <ModalMaterialInformation
          v-if="state.isShowMatertialModal"
          :id="state.selectedId"
          @close="unmountCloseModal"
        />
      </Teleport>
    </template>
  </YTableNew>
</template>

<script setup lang="ts">
import ModalDetal from '@/components/BaseDetal/ModalDetal.vue';
import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';
import ModalCbed from '@/components/CbEd/ModalCbed.vue';
import ModalMaterialInformation from '@/components/Materials/ModalMaterialInformation.vue';
import { IUpComingTableProps } from '@/components/Sclad/ComingToSclad/interfaces/interfaces';
import {
  IProductList,
  PositionItemType,
  WaybilTypeComingEnums
} from '@sep-erp-server/zod-shared';
import { computed, reactive } from 'vue';

defineOptions({
  name: 'UpComingTable'
});

const props = defineProps<IUpComingTableProps>();

const totalSum = computed(() =>
  props.items.reduce((sum, item) => sum + item.sum, 0)
);

const isProvider = computed<boolean>(
  () => props.type === WaybilTypeComingEnums.provider
);
const isAssemble = computed<boolean>(
  () => props.type === WaybilTypeComingEnums.cbed
);
const isMetalloworking = computed<boolean>(
  () => props.type === WaybilTypeComingEnums.metal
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
 * @param {IProductList} product
 */

const handleDblclick = (
  // есть старые записи с типом 'mat'
  product: Omit<IProductList, 'type'> & { type: PositionItemType | 'mat' }
): void => {
  state.selectedId = product.id;

  switch (product.type) {
    case PositionItemType.detal:
      state.isShowDetalModal = true;
      break;

    case PositionItemType.cbed:
      state.isShowCbedModal = true;
      break;

    case PositionItemType.product:
      state.isShowProductModal = true;
      break;

    case PositionItemType.material:
    case 'mat':
      state.isShowMatertialModal = true;
      break;

    default:
      state.selectedId = null;
      break;
  }
};
</script>

<style scoped>
.up-coming-table {
  color: var(--black3);
}

.up-coming-table__th {
  height: 66px;
}

.up-coming-table__row:last-child {
  position: sticky;
  bottom: 0;
  background-color: var(--white);
}
.up-coming-table__th,
.up-coming-table__td {
  hyphens: auto;
}

.up-coming-table__td {
  --td-vertical-padding: 10.5px;
}

.up-coming-table:has(.up-coming-table__badges) .up-coming-table__td {
  --td-vertical-padding: 9px;
}

.up-coming-table__td_center {
  text-align: center;
}

.up-coming-table__th_designation {
  width: 170px;
}

.up-coming-table__th_name {
  width: 308px;
}

.up-coming-table__th_name-assemble {
  width: 843px;
}

.up-coming-table__th_name-metalloworking {
  width: 910px;
}

.up-coming-table__th_ez {
  width: 110px;
}
.up-coming-table__th_sum {
  width: 90px;
}

.up-coming-table__th_type {
  width: 70px;
  max-width: 115px;
}

.up-coming-table__th_type-wide {
  width: 115px;
}

.up-coming-table__th_count {
  width: 110px;
}

.up-coming-table__th_note {
  width: 290px;
}
</style>
