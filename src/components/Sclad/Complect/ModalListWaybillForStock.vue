<template>
  <ModalRight
    v-bind="props"
    data-tour-id="ModalListWaybillForStock-Main"
    width="600px"
    :is-error="state.isFetchError"
    :loader="state.loader"
    @unmount-close="closeModal"
    @unmount-refresh="loadWaybills"
    @unmount-support="startThisTour"
  >
    <template #title> Список отгрузок </template>
    <template #default>
      <div data-testid="ModalListWaybillForStock-DestroyModalRight">
        <div data-testid="ModalListWaybillForStock-Hiddens">
          <YTable
            class="list-waybill-table"
            data-testid="ModalListWaybillForStock-Table"
          >
            <template #colspan>
              <col style="width: 40px" />
              <col style="width: 100px" />
              <col style="width: 70px" />
              <col style="width: clamp(100px, 320px, 100%)" />
            </template>
            <template #head>
              <YHeadTableRow
                data-testid="ModalListWaybillForStock-TableHeadRow"
              >
                <YTableTh
                  data-testid="ModalListWaybillForStock-TableHeadNumber"
                  data-tour-id="ModalListWaybillForStock-Column-Element-1"
                >
                  №
                </YTableTh>
                <YTableTh
                  data-testid="ModalListWaybillForStock-TableHeadDate"
                  data-tour-id="ModalListWaybillForStock-Column-DataIVremya-2"
                >
                  Дата и время
                </YTableTh>
                <YTableTh
                  data-testid="ModalListWaybillForStock-TableHeadQuantity"
                  data-tour-id="ModalListWaybillForStock-Column-KolVo-3"
                >
                  Кол-во
                </YTableTh>
                <YTableTh
                  data-testid="ModalListWaybillForStock-TableHeadFIO"
                  data-tour-id="ModalListWaybillForStock-Column-Fio-4"
                  >ФИО</YTableTh
                >
              </YHeadTableRow>
            </template>
            <template #body>
              <YTableRow
                v-for="(wb, inx) of state.waybils"
                :key="inx"
                :data-testid="`ModalListWaybillForStock-TableBodyRow${wb.id}`"
              >
                <YTableTd
                  class="center"
                  data-testid="ModalListWaybillForStock-TableBodyRowNumber"
                >
                  {{ inx + 1 }}
                </YTableTd>
                <YTableTd
                  class="center"
                  data-testid="ModalListWaybillForStock-TableBodyRowDate"
                >
                  {{ new Date(wb.createdAt).toLocaleString('ru-RU') }}
                </YTableTd>
                <YTableTd
                  class="center"
                  data-testid="ModalListWaybillForStock-TableBodyRowQuantity"
                >
                  {{ wb.count }}
                </YTableTd>
                <YTableTd
                  class="center"
                  data-testid="ModalListWaybillForStock-TableBodyRowFIO"
                >
                  -
                </YTableTd>
              </YTableRow>
            </template>
          </YTable>
        </div>
      </div>
    </template>
  </ModalRight>
</template>
<script setup lang="ts">
import { useTour } from '@/extensions/use-tour';
import { modalListWaybillForStockTour } from './modal-list-waybill-for-stock.tour';
/**
 * [TemplateDiscovery]:
 * /complect_kit/0/null/null Скомплектованные наборы
 * [DiscoveryConditions]:
 * Кликнул на иконку плюсик в графе  "Инфо об отгрузке"
 */

import { reactive, watch } from 'vue';
import type {
  IModalListWaybillForStockProps,
  IModalListWaybillForStockState
} from '@/components/Sclad/Complect/interfaces/interfaces';
import ModalRight from '@/UI/ModalRight.vue';
import { IYModalEmit } from '@/UI/interfaces/interfaces';
import useWaybill from '@/api/waybill';
import { isAbortError, showMessage } from '@/utils';
import { isClientError } from '@pksep/reqi';

const emits = defineEmits<IYModalEmit>();
const props = withDefaults(defineProps<IModalListWaybillForStockProps>(), {});
const { fetchWaybillsByStockOrder } = useWaybill();

const state = reactive<IModalListWaybillForStockState>({
  isFetchError: false,
  waybils: [],
  loader: false
});

/** Закрывает модальное окно со списком отгрузок. */
const closeModal = (): void => {
  // Уведомляем родительский компонент о закрытии окна.
  emits('unmount-close');
};

/** Сбрасывает данные и статусы модального окна после закрытия. */
const reset = (): void => {
  // Очищаем строки предыдущего заказа склада.
  state.waybils = [];
  // Сбрасываем ошибку основного запроса.
  state.isFetchError = false;
  // Гарантированно выключаем loader.
  state.loader = false;
};

/** Загружает накладные для выбранного заказа склада. */
const loadWaybills = async (): Promise<void> => {
  // Не выполняем основной запрос без идентификатора заказа склада.
  if (!props.stockId) return closeModal();

  // Сохраняем текущие строки для восстановления после ошибки обновления.
  const previousWaybills = state.waybils;
  // Сбрасываем ошибку перед повторным запросом.
  state.isFetchError = false;
  // Показываем общий loader модального окна.
  state.loader = true;

  try {
    // Загружаем накладные напрямую через API-модуль.
    const waybills = await fetchWaybillsByStockOrder(props.stockId);

    if (!waybills) {
      // Пустой ответ основного запроса отображаем на всё модальное окно.
      state.isFetchError = true;
      return;
    }

    // Формируем новый массив атомарно, не накапливая строки прошлых открытий.
    state.waybils = waybills.map(waybill => ({
      ...waybill,
      count: (waybill.product || []).reduce(
        (count, product) =>
          product.worker_id === props.stockId ? product.kol || 0 : count,
        0
      )
    }));
  } catch (error) {
    // Восстанавливаем последние успешно загруженные строки.
    state.waybils = previousWaybills;

    // Отменённый запрос не отображаем как ошибку интерфейса.
    if (isAbortError(error)) return;

    // Ошибка основного запроса скрывает содержимое всего модального окна.
    state.isFetchError = true;

    if (isClientError(error)) {
      // Показываем сообщение только для известной клиентской ошибки.
      showMessage('', error.message, 'e');
      return;
    }

    // Неизвестную ошибку передаём глобальному обработчику.
    throw error;
  } finally {
    // Завершаем индикацию загрузки при любом результате запроса.
    state.loader = false;
  }
};

watch(
  () => props.open,
  async () => {
    if (!props.open) {
      // После закрытия очищаем состояние предыдущего заказа.
      reset();
      return;
    }

    // При открытии выполняем основной запрос модального окна.
    await loadWaybills();
  }
);

const { startThisTour } = useTour(
  'modal-list-waybill-for-stock-tour',
  modalListWaybillForStockTour
);
</script>

<style scoped>
.list-waybill-table {
  max-height: calc(100vh - 100px);

  & th {
    height: 66px;
  }

  & td {
    height: 40px;
  }
}
</style>
