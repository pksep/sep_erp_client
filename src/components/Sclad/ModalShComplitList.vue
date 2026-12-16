<template>
  <ModalRight
    v-bind="props"
    class="modal-sh-complit-list"
    data-tour-id="ModalShComplitList-Main"
    width="590px"
    :is-error="state.isFetchError"
    :loader="state.loader"
    @close="closeModal"
    @unmount-refresh="loadShipment"
    @unmount-support="startThisTour"
  >
    <template #title>Список отгрузок</template>
    <div data-testid="ModalShComplitList-Hiddens">
      <p
        class="modal-sh-complit-list-info"
        data-testid="ModalShComplitList-Type-Name"
        data-tour-id="ModalShComplitList-OrderNumber"
      >
        <span data-testid="ModalShComplitList-Name">№ заказа:</span>
        {{ state.selectShipment?.number_order }}
      </p>

      <div
        class="modal-sh-complit-list-block"
        data-testid="ModalShComplitList-Table-Block"
      >
        <YTable
          v-if="state.shipmentList?.length"
          class="modal-sh-complit-list__table"
          data-testid="ModalShComplitList-Table-Buyers"
          data-tour-id="ModalShComplitList-ShipmentsTable"
        >
          <template #colspan>
            <col style="width: 100px" />
            <col style="width: 90px" />
            <col style="width: 233px" />
            <col style="width: 100px" />
          </template>
          <template #head>
            <YHeadTableRowNew data-testid="ModalShComplitList-RowBuyers">
              <YTableTh
                class="modal-sh-complit-list__th"
                data-testid="ModalShComplitList-TableHeader-NumberOrder"
                data-tour-id="ModalShComplitList-Column-Otgruzki-1"
                rowspan="2"
              >
                № отгрузки
              </YTableTh>

              <YTableTh
                class="modal-sh-complit-list__th"
                data-testid="ModalShComplitList-TableHeader-DateShipmentFakt"
                data-tour-id="ModalShComplitList-Column-DataOtgruzki-2"
                rowspan="2"
              >
                Дата отгрузки
              </YTableTh>

              <YTableTh
                class="modal-sh-complit-list__th"
                colspan="2"
                data-tour-id="ModalShComplitList-Column-OtgruzhennyeZakazy-3"
                rowspan="1"
                >Отгруженные заказы</YTableTh
              >
            </YHeadTableRowNew>

            <YHeadTableRowNew>
              <YTableTh
                class="border-left blue-title modal-sh-complit-list__th"
                data-testid="ModalShComplitList-TableHeader-NumberOrder"
                data-tour-id="ModalShComplitList-Column-Zakaza-4"
                rowspan="2"
              >
                № заказа
              </YTableTh>

              <YTableTh
                class="blue-title modal-sh-complit-list__th"
                colspan="1"
                data-testid="ModalShComplitList-TableHeader-Shipped"
                data-tour-id="ModalShComplitList-Column-OtgruzhenoPoZakazu-5"
              >
                Отгружено по заказу
              </YTableTh>
            </YHeadTableRowNew>
          </template>
          <template #body>
            <YTableRowNew
              v-for="(shComplit, i) of state.shipmentList"
              :key="i"
              :data-testid="`ModalShComplitList-Tbody${i}`"
              @dblclick.stop="
                () =>
                  shComplit.rowSpan
                    ? openShComplit(shComplit.id)
                    : openShipmentModal(shComplit.id)
              "
            >
              <YTableTd
                v-if="shComplit.rowSpan"
                class="border-top"
                data-testid="ModalShComplitList-Tbody-NumberComplit"
                :rowspan="shComplit.rowSpan"
              >
                {{ shComplit.numberComplit }}
              </YTableTd>
              <YTableTd
                v-if="shComplit.rowSpan"
                class="border-top"
                data-testid="ModalShComplitList-Tbody-DateShipmentsFakt"
                :rowspan="shComplit.rowSpan"
              >
                {{ getLocalDate(shComplit.dateShipmentsFakt) }}
              </YTableTd>
              <YTableTd
                v-if="!shComplit.rowSpan"
                class="border-left"
                data-testid="ModalShComplitList-Tbody-NumberOrder"
              >
                {{ shComplit?.numberOrder }}
              </YTableTd>
              <YTableTd
                v-if="!shComplit.rowSpan"
                class="center"
                data-testid="ModalShComplitList-Tbody-Shipped"
              >
                {{ shComplit.kol ?? 0 }}
              </YTableTd>
            </YTableRowNew>
          </template>
        </YTable>
        <span v-else data-testid="ModalShComplitList-NoOrdersBuyers"
          >Отгрузок нет
        </span>
      </div>
    </div>

    <template #bottom>
      <div class="modal-sh-complit-list__buttons">
        <YButton
          class="modal-sh-complit-list__button"
          data-tour-id="ModalShComplitList-Button-Zakryt-1"
          type="outline"
          @click="closeModal"
        >
          Закрыть
        </YButton>
      </div>
    </template>
  </ModalRight>

  <ModalShComlitUpdate
    :complit-id="state.selectShComplitId"
    :data-testid="`ModalShComplitList-Modal-ShComplitUpdate${state.selectShComplitId}`"
    :open="!!state.selectShComplitId"
    @unmount-close="handleCloseShComlit"
    @unmount-comeback="handleComebackShComplit"
  />

  <ModalShipments
    :data-testid="`ModalShComplitList-modal-Shipments${state.selectShipmentId}`"
    :id-shipments="state.selectShipmentId"
    :open="state.shipmentModal"
    @unmount-close="state.shipmentModal = false"
  />
</template>
<script setup lang="ts">
import { useTour } from '@/extensions/use-tour';
import { modalShComplitListTour } from './modal-sh-complit-list.tour';
/**
 * [TemplateDiscovery]:
 * Склад: Задачи на отгрузку
 * [DiscoveryConditions]:
 * Кликнул на заказ => "Открыть отгрузки"
 */

import { reactive, watch } from 'vue';
import {
  IModalShComplitList,
  ITableShipmentsList
} from '@/components/Sclad/interfaces/interfaces';
import { useShipmentStore } from '@/stores/shipments';
import ModalShipments from '@/components/IssueShipment/ModalShipments.vue';
import ModalRight from '@/UI/ModalRight.vue';
import ModalShComlitUpdate from '@/components/Sclad/IssueToPull/ModalShComlitUpdate.vue';
import { getLocalDate } from '@/utils/date/date-to-locale';
import { isAbortError, showMessage } from '@/utils';
import { isClientError } from '@pksep/reqi';

const shipmentsStore = useShipmentStore();

const emit = defineEmits(['close']);
const props = withDefaults(defineProps<IModalShComplitList>(), {});

const state = reactive({
  loader: false,
  isFetchError: false,
  selectShipmentId: null,
  shipmentModal: false,
  selectShComplitId: null,
  selectShipment: null,
  shipmentList: [] as ITableShipmentsList[]
});

const closeModal = () => {
  emit('close');
};

const openShComplit = (shComplitId: number): void => {
  state.selectShComplitId = shComplitId;
};

const openShipmentModal = (shipmentId: number): void => {
  state.selectShipmentId = shipmentId;
  state.shipmentModal = true;
};

const handleCloseShComlit = (): void => {
  state.selectShComplitId = null;
};

const handleComebackShComplit = (id: number): void => {
  let isDeleteComplit = false;
  let isFoundComebackComplit = false;
  state.shipmentList = state.shipmentList.filter(shComplit => {
    if (shComplit.id === id) {
      isFoundComebackComplit = true;
      return false;
    }

    if (isFoundComebackComplit && shComplit.numberOrder && !isDeleteComplit) {
      isDeleteComplit = true;
      return false;
    }
    return true;
  });
};

/** Загружает основную отгрузку для построения списка комплектований. */
const loadShipment = async (): Promise<void> => {
  // Не выполняем запрос без идентификатора отгрузки.
  if (!props.shipmentId) return closeModal();
  // Сохраняем текущую сущность для восстановления после ошибки обновления.
  const previousShipment = state.selectShipment;
  // Сбрасываем ошибку перед повторной загрузкой.
  state.isFetchError = false;
  state.loader = true;
  try {
    // Выполняем основной запрос модального окна.
    const shipment = await shipmentsStore.fetchGetOneShipment(props.shipmentId);
    if (!shipment) {
      state.isFetchError = true;
      return;
    }
    state.selectShipment = shipment;

    // Перестраиваем строки после успешной загрузки сущности.
    const data = [];
    state.selectShipment?.sh_complits?.forEach(shComplit => {
      const object: ITableShipmentsList = {};
      object.rowSpan = shComplit.shipments?.length + 1;
      object.numberComplit = shComplit.number_complit;
      object.dateShipmentsFakt = shComplit.date_shipments_fakt;
      object.id = shComplit.id;
      data.push(object);

      shComplit.shipments.forEach(shipmentItem => {
        const row: ITableShipmentsList = {};
        row.numberOrder = shipmentItem.number_order;
        row.id = shipmentItem.id;
        row.kol = shComplit.shipped_shipments?.find(
          shippedItem => shippedItem.id === shipmentItem.id
        )?.shipped;
        data.push(row);
      });
    });
    state.shipmentList = data;
  } catch (error) {
    // Восстанавливаем последние успешно загруженные данные.
    state.selectShipment = previousShipment;
    // Отменённый запрос не отображаем как ошибку.
    if (isAbortError(error)) return;
    state.isFetchError = true;
    // Сообщение показываем только для клиентской ошибки.
    if (isClientError(error)) {
      showMessage('', error.message, 'e');
      return;
    }
    throw error;
  } finally {
    // Всегда завершаем состояние загрузки.
    state.loader = false;
  }
};

watch(
  () => props.open,
  async () => {
    if (props.open) {
      // При открытии загружаем основную отгрузку.
      await loadShipment();
    } else {
      // При закрытии сбрасываем состояние ошибки.
      state.isFetchError = false;
    }
  }
);

const { startThisTour } = useTour(
  'modal-sh-complit-list-tour',
  modalShComplitListTour
);
</script>

<style scoped>
.modal-sh-complit-list-info {
  margin: -5px 0 0;
  font-weight: 400;
  font-size: 18px;
  line-height: 100%;
  letter-spacing: 0;

  & span {
    color: var(--text-brand);
  }
}

.modal-sh-complit-list-block {
  margin-top: 10px;
}

.border-left {
  border-left: 0.5px solid var(--border-table) !important;
}

.border-top {
  border-top: 0.5px solid var(--border-table) !important;
}

.modal-sh-complit-list__table td {
  height: 40px;
}

.modal-sh-complit-list__th {
  height: 40px;
}

.modal-sh-complit-list__buttons {
  display: flex;
  justify-content: center;
}

.blue-title {
  color: var(--text-brand);
}
</style>
