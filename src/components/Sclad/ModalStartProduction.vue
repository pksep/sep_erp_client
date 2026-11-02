<template>
  <ModalRight
    v-bind="props"
    class="modal-start-production"
    data-tour-id="ModalStartProduction-Main"
    width="870px"
    @unmount-close="unmountCloseModal"
    @unmount-support="startThisTour"
  >
    <template #title>{{ $t('startProduction.title') }}</template>

    <template #default>
      <section
        class="modal-start-production__section"
        data-testid="ModalStartProduction-ModalContent"
      >
        <div
          class="modal-start-production__block"
          data-testid="ModalStartProduction-OrderInfoBlock"
        >
          <p
            class="modal-start-production__info"
            data-testid="ModalStartProduction-OrderDateTitle"
          >
            Дата заказа:
            <span data-testid="ModalStartProduction-OrderDateValue">
              {{ state.date_order }}
            </span>

            <YIcon
              class="modal-shipments-to-ized__copy"
              height="24"
              name="copy"
              width="24"
              @click="copyToClipboard(state.date_order)"
            />
          </p>
        </div>

        <div
          class="modal-start-production__block"
          data-testid="ModalStartProduction-ComplectationSection"
        >
          <h3
            class="modal-start-production__block-title"
            data-testid="ModalStartProduction-ComplectationTitle"
          >
            {{ $t('startProduction.blockTitle.complectation') }}
          </h3>

          <YTable
            class="modal-start-production__table"
            data-testid="ModalStartProduction-ComplectationTable"
          >
            <template #head>
              <YHeadTableRow
                data-testid="ModalStartProduction-ComplectationTableHeader-Row"
              >
                <YTableTh
                  class="modal-start-production__th modal-start-production__th_designation"
                  data-testid="ModalStartProduction-ComplectationTableHeader-Designation"
                  data-tour-id="ModalStartProduction-Column-StartproductionTableHeadersDesignation-1"
                >
                  {{ $t('startProduction.table.headers.designation') }}
                </YTableTh>

                <YTableTh
                  class="modal-start-production__th modal-start-production__th_name"
                  data-testid="ModalStartProduction-ComplectationTableHeader-Name"
                  data-tour-id="ModalStartProduction-Column-StartproductionTableHeadersName-2"
                >
                  {{ $t('startProduction.table.headers.name') }}
                </YTableTh>

                <YTableTh
                  class="modal-start-production__th modal-start-production__th_date"
                  data-testid="ModalStartProduction-ComplectationTableHeader-Date"
                  data-tour-id="ModalStartProduction-Column-DataTrebuemoiGotovnostiSklada-3"
                >
                  Дата требуемой готовности склада
                </YTableTh>

                <YTableTh
                  class="modal-start-production__th modal-start-production__th_count"
                  data-testid="ModalStartProduction-ComplectationTableHeader-OrderQuantity"
                  data-tour-id="ModalStartProduction-Column-StartproductionTableHeadersQuantitybycustomerorders-4"
                >
                  <YTooltip
                    class="modal-start-production__tooltip"
                    data-testid="ModalStartProduction-ComplectationTableHeader-OrderQuantity-Tooltip"
                    position="top-right"
                    :hint="
                      $t(
                        'startProduction.table.headers.quantityByCustomerOrders'
                      )
                    "
                  >
                    {{
                      $t(
                        'startProduction.table.headers.quantityByCustomerOrders'
                      )
                    }}
                  </YTooltip>
                </YTableTh>

                <YTableTh
                  class="modal-start-production__th modal-start-production__th_recomendation"
                  data-testid="ModalStartProduction-ComplectationTableHeader-Recommendation"
                  data-tour-id="ModalStartProduction-Column-StartproductionTableHeadersRecommendationforordering-5"
                >
                  {{
                    $t(
                      'startProduction.table.headers.recommendationForOrdering'
                    )
                  }}
                </YTableTh>

                <YTableTh
                  class="modal-start-production__th modal-start-production__th_quantity"
                  data-testid="ModalStartProduction-ComplectationTableHeader-MyQuantity"
                  data-tour-id="ModalStartProduction-Column-StartproductionTableHeadersMyquantity-6"
                >
                  {{ $t('startProduction.table.headers.myQuantity') }}
                </YTableTh>
              </YHeadTableRow>
            </template>

            <template #body>
              <YTableRow
                v-for="(izd, idx) of state.komplect"
                :key="idx"
                :data-testid="`ModalStartProduction-ComplectationTableRow${izd.id}`"
              >
                <YTableTd
                  class="modal-start-production__td center"
                  data-testid="ModalStartProduction-ComplectationTable-TypeDesignation"
                >
                  {{ izd.designation }}
                </YTableTd>

                <YTableTd
                  class="modal-start-production__td"
                  data-testid="ModalStartProduction-ComplectationTable-TypeName"
                >
                  <TableNameCell
                    :attention="izd.attention"
                    :description="izd?.description"
                    :discontinued="izd.discontinues"
                    :is-link="false"
                  >
                    {{ izd.name }}
                  </TableNameCell>
                </YTableTd>

                <YTableTd
                  class="modal-start-production__td modal-start-production__td_center"
                  data-testid="ModalStartProduction-ComplectationTable-ShipmentsKolvo"
                >
                  <div class="modal-start-production__wrapper">
                    <ProductionReadinessCalendar
                      is-select-time
                      :set-date="izd.requiredDate"
                      @change="value => handleChangePositionDate(value, izd)"
                    />
                  </div>
                </YTableTd>

                <YTableTd
                  class="modal-start-production__td modal-start-production__td_center"
                  data-testid="ModalStartProduction-ComplectationTable-ShipmentsKolvo"
                >
                  {{ izd.shipmentsCount }}
                </YTableTd>

                <YTableTd
                  class="modal-start-production__td modal-start-production__td_center"
                  data-testid="ModalStartProduction-ComplectationTable-ShipmentsKolvo"
                >
                  {{ izd.minRemaining * 3 + izd.shipmentsCount }}
                </YTableTd>

                <YTableTd
                  class="modal-start-production__td modal-start-production__td_input"
                  data-testid="ModalStartProduction-ComplectationTable-ShipmentsCenter"
                >
                  <YInputNumber
                    v-model="izd.myQuantity"
                    class="modal-start-production__input minor"
                    data-testid="ModalStartProduction-ComplectationTable-ShipmentsCenterInput"
                    size="small"
                    is-integer
                    @change="
                      e =>
                        changeKolvo(idx, (e.target as HTMLInputElement).value)
                    "
                  />
                </YTableTd>
              </YTableRow>
            </template>
          </YTable>
        </div>

        <div
          class="modal-start-production__block"
          data-testid="ModalStartProduction-NoteSection"
        >
          <h3
            class="modal-start-production__block-title"
            data-testid="ModalStartProduction-NoteTitle"
          >
            {{ $t('startProduction.blockTitle.description') }}
          </h3>

          <YTextarea
            v-model="state.description"
            class="modal-start-production__textarea minor"
            data-testid="ModalStartProduction-NoteTextarea"
            data-tour-id="ModalStartProduction-Field-Pole1-1"
            :placeholder="$t('startProduction.textarea.placeholder')"
          />
        </div>
      </section>
      <Loader
        v-if="state.loader"
        :key="state.description_loader"
        data-testid="ModalStartProduction-Loader"
        :description="state.description_loader"
      />
    </template>

    <template #bottom>
      <div
        class="modal-start-production__buttons"
        data-testid="ModalStartProduction-ComplectationTable-ButtonControl"
      >
        <YButton
          class="modal-start-production__button"
          data-testid="ModalStartProduction-ComplectationTable-CancelButton"
          data-tour-id="ModalStartProduction-Button-StartproductionButtonsCancel-1"
          type="outline"
          autofocus
          @click="unmountCloseModal"
        >
          {{ $t('startProduction.buttons.cancel') }}
        </YButton>

        <YButton
          v-permission-disabled="props.actionPermission"
          class="modal-start-production__button"
          data-testid="ModalStartProduction-ComplectationTable-InProduction"
          data-tour-id="ModalStartProduction-Button-StartproductionButtonsIntoproduction-2"
          :disabled="state.loader || !state.ready || !state.komplect.length"
          @click="start"
        >
          {{ $t('startProduction.buttons.intoProduction') }}
        </YButton>
      </div>
    </template>
  </ModalRight>
</template>
<script setup lang="ts">
import ProductionReadinessCalendar from '@/UI/ProductionReadinessCalendar.vue';
import { useTour } from '@/extensions/use-tour';
import { modalStartProductionTour } from './modal-start-production.tour';
/**
 * [TemplateDiscovery]:
 * Дефицит сборочных единиц => Запустить в производство
 * [DiscoveryConditions]:
 * Кликнул на "чекбокс выбрать сборку" => "Запустить в производство" => Запустить в производство
 */

import { reactive, watch } from 'vue';
import { useStockOrderStore } from '@/stores/stock-order';
import {
  IModalStartProductionEmit,
  IModalStartProductionProps,
  IStartProductionCurrentRow,
  IStartProductionModalRow,
  TModalStartProductionSave
} from '@/components/Sclad/interfaces/interfaces';
import { showMessage } from '@/utils';
import {
  dateToTimestampFormat,
  IzdType,
  ModelCbed,
  ModelDetalDeficit,
  ModelProductDeficit,
  ModelStockOrder,
  moreMinusNum,
  statusWorkingsDeficit
} from '@pksep/zod-shared';
import ModalRight from '@/UI/ModalRight.vue';
import { copyToClipboard } from '@/utils/copy-to-clipboard';
import { getLocalDate } from '@/utils/date/date-to-locale';
import TableNameCell from '@/UI/Table/TableNameCell.vue';
import useProduct from '@/api/product';
import useCbed from '@/api/cbed';
import useDetal from '@/api/detal';

const stockOrderStore = useStockOrderStore();
const { fetchDeficit: fetchProductDeficit } = useProduct();
const { fetchPaginateDeficit: fetchCbedDeficit } = useCbed();
const { fetchDetalDeficit } = useDetal();
const emit = defineEmits<IModalStartProductionEmit>();

const props = withDefaults(defineProps<IModalStartProductionProps>(), {});

const state = reactive<{
  date_order: string;
  number_order: string;
  description: string;
  komplect: IStartProductionModalRow[];
  loader: boolean;
  ready: boolean;
  description_loader: string;
  search: string;
}>({
  date_order: getLocalDate(new Date()),
  number_order: '',
  description: '',

  komplect: [],
  loader: false,
  ready: false,
  description_loader: '',
  search: ''
});

const signatures = new Map<number, string>();
let openRequestId = 0;

/** Нормализует актуальную строку дефицита для общей модалки. */
const normalizeDeficit = (
  entity: ModelProductDeficit | ModelCbed | ModelDetalDeficit,
  type: IzdType
): IStartProductionCurrentRow => {
  // Для сборок таблица рассчитывает «Свое кол-во» из потребности и заказанного.
  const myQuantity =
    type === IzdType.cbed
      ? moreMinusNum(
          Number('deficit_by_sclad' in entity ? entity.deficit_by_sclad : 0) -
            Number(entity.quantity) -
            Number(entity.production_ordered)
        )
      : 'myQuantity' in entity
        ? Number(entity.myQuantity)
        : 0;
  const shipmentsCount = Number(entity.shipments_kolvo) || 0;
  const minRemaining = Number(entity.min_remaining) || 0;
  const designation =
    'designation' in entity ? String(entity.designation || '') : '';
  const description = entity.description || null;
  const discontinues = Boolean(entity.discontinued);

  // Снимок включает поля, влияющие на количество, и данные видимой строки.
  const signature = JSON.stringify({
    updatedAt: 'updatedAt' in entity ? entity.updatedAt : null,
    name: entity.name,
    designation,
    description,
    attention: entity.attention,
    discontinues,
    deficit: entity.deficit,
    quantity: entity.quantity,
    productionOrdered: entity.production_ordered,
    demand: 'deficit_by_sclad' in entity ? entity.deficit_by_sclad : null,
    warehouseReadinessDate:
      'warehouseReadinessDate' in entity ? entity.warehouseReadinessDate : null,
    myQuantity,
    shipmentsCount,
    minRemaining
  });

  return {
    id: Number(entity.id),
    name: entity.name,
    designation,
    description,
    attention: Boolean(entity.attention),
    discontinues,
    myQuantity,
    shipmentsCount,
    shipments_kolvo: shipmentsCount,
    minRemaining,
    signature
  };
};

/** Загружает выбранные позиции из уже существующих маршрутов дефицита. */
const fetchCurrentDeficits = async (
  type: IzdType,
  ids: number[]
): Promise<Map<number, IStartProductionCurrentRow>> => {
  const current = new Map<number, IStartProductionCurrentRow>();
  const batches: number[][] = [];

  // Размер группы не превышает лимит страницы самого узкого маршрута.
  for (let index = 0; index < ids.length; index += 40) {
    batches.push(ids.slice(index, index + 40));
  }

  const responses = await Promise.all(
    batches.map(async batch => {
      if (type === IzdType.product) {
        const response = await fetchProductDeficit({
          productIds: batch,
          statusWorking: statusWorkingsDeficit.all,
          searchString: '',
          page: 0,
          sort: [],
          isDiscontinued: false
        });

        if (!response) throw new Error('Product deficit is unavailable');

        return response.rows.map(row => normalizeDeficit(row, type));
      }

      if (type === IzdType.cbed) {
        const response = await fetchCbedDeficit({
          cbedIds: batch,
          statusWorking: statusWorkingsDeficit.all,
          searchString: '',
          page: 0,
          sort: [],
          isDiscontinued: false
        });

        if (!response) throw new Error('Cbed deficit is unavailable');

        return response.rows.map(row => normalizeDeficit(row, type));
      }

      if (type !== IzdType.detal) {
        throw new Error('Unsupported production type');
      }

      const response = await fetchDetalDeficit({
        detalIds: batch,
        statusWorking: statusWorkingsDeficit.all,
        searchString: '',
        page: 0,
        sort: [],
        isDiscontinued: false
      });

      if (!response) throw new Error('Detal deficit is unavailable');

      return response.rows.map(row => normalizeDeficit(row, type));
    })
  );

  responses.flat().forEach(row => current.set(row.id, row));

  return current;
};

/** Применяет свежие значения, сохраняя выбранные даты при повторной проверке. */
const applyCurrentDeficits = (
  rows: IStartProductionModalRow[],
  current: Map<number, IStartProductionCurrentRow>,
  preserveUnchangedQuantity = false
): number[] => {
  const missingIds: number[] = [];

  state.komplect = rows.flatMap(row => {
    const fresh = current.get(row.id);

    if (!fresh) {
      missingIds.push(row.id);
      return [];
    }

    const { signature, ...values } = fresh;
    const quantity =
      preserveUnchangedQuantity && signatures.get(row.id) === signature
        ? row.myQuantity
        : values.myQuantity;

    signatures.set(row.id, signature);

    return [{ ...row, ...values, myQuantity: quantity }];
  });

  missingIds.forEach(id => signatures.delete(id));

  return missingIds;
};

/** Сообщает, какие выбранные позиции больше не входят в дефицит. */
const notifyMissing = (ids: number[]): void => {
  if (!ids.length) return;

  showMessage(
    '',
    `Позиции ${ids.join(', ')} больше не входят в дефицит и убраны из запуска.`,
    'w'
  );
};

/** Закрывает модалку через существующее событие родительской страницы. */
const unmountCloseModal = (): void => {
  ++openRequestId;
  state.ready = false;
  emit('unmount-close');
};

watch(
  () => props.open,
  async (isOpen): Promise<void> => {
    const requestId = ++openRequestId;

    if (!isOpen) {
      state.ready = false;
      return;
    }

    if (!props.parametrs) return unmountCloseModal();

    state.ready = false;
    state.loader = true;
    state.komplect = [];
    signatures.clear();

    const selected = props.parametrs.izd.map(parametr => ({
      ...parametr,
      requiredDate: null
    }));

    try {
      const current = await fetchCurrentDeficits(
        props.parametrs.type,
        selected.map(row => row.id)
      );

      if (requestId !== openRequestId) return;

      notifyMissing(applyCurrentDeficits(selected, current));
      state.ready = true;

      const count =
        (await stockOrderStore.fetchStockOrdersCount()) || new Date().getTime();

      if (requestId === openRequestId) {
        state.number_order =
          state.date_order.slice(state.date_order.length - 2) +
          '-' +
          (+count + 1);
      }
    } catch {
      if (requestId === openRequestId) {
        state.ready = false;
        showMessage(
          '',
          'Не удалось обновить дефицит. Откройте окно снова.',
          'e'
        );
      }
    } finally {
      if (requestId === openRequestId) state.loader = false;
    }
  },
  { immediate: true }
);

/** Сохраняет значение поля количества для совместимости с формой. */
const changeKolvo = (idx: number, value: string): void => {
  if (Number(value) > 0)
    return showMessage(
      '',
      '',
      'Указанное количество неверно, для запуска в производство',
      'w'
    );
  state.komplect[idx].my_kolvo = value;
};

/** Сохраняет выбранную дату для конкретной позиции. */
const handleChangePositionDate = (
  value: Date | null,
  izd: {
    requiredDate: Date | null;
  }
): void => {
  izd.requiredDate = value;
};

/** Сверяет выбранные позиции с сервером перед созданием заказа склада. */
const start = async (): Promise<void> => {
  if (!state.ready || state.loader) return;

  if (!props.parametrs || !props.parametrs.izd)
    return showMessage('', 'Сначала выберите изделие', 'w');

  // Даты обязательны только для позиций, которые войдут в заказ.
  if (
    state.komplect.some(
      row =>
        row.myQuantity >= 1 &&
        (!row.requiredDate || !Number.isFinite(row.requiredDate.getTime()))
    )
  ) {
    showMessage(
      '',
      'Укажите дату требуемой готовности склада для каждой позиции с количеством от 1.',
      'w'
    );

    return;
  }

  state.loader = true;
  const requestId = openRequestId;

  try {
    const current = await fetchCurrentDeficits(
      props.parametrs.type,
      state.komplect.map(row => row.id)
    );
    const changedRows = state.komplect.filter(
      row => current.get(row.id)?.signature !== signatures.get(row.id)
    );

    if (requestId !== openRequestId) return;

    if (changedRows.length) {
      notifyMissing(applyCurrentDeficits(state.komplect, current, true));
      const conflictMessage =
        `Позиции ${changedRows.map(row => row.designation || row.name).join(', ')} изменились после открытия окна. ` +
        'Проверьте обновленный список и снова нажмите «В производство».';
      showMessage('', conflictMessage, 'w');
      return;
    }

    const workersData = {
      date_order: dateToTimestampFormat(state.date_order),
      number_order: state.number_order,
      description: state.description,
      type: props.parametrs.type
    };
    const data = {};
    const working = [];

    for (const komplect of state.komplect) {
      // Если количество не выбрано, позицию не отправляем.
      if (komplect.myQuantity < 1) continue;

      data['my_kolvo'] = Number(komplect.myQuantity);
      data['shipments_kolvo'] = komplect.shipments_kolvo;
      data['warehouseReadinessDate'] = komplect.requiredDate?.toISOString();

      working.push({
        ...data,
        object_id: komplect.id
      });
    }

    if (!working.length) {
      showMessage('', 'Комплектация не определена', 'w');
      return;
    }

    const submittedRows = [...state.komplect];
    const res = await stockOrderStore.fetchCreateDeficitStockOrder({
      workersComplect: working,
      workersData
    });
    endResult(res, submittedRows, requestId);
  } catch {
    showMessage('', 'Не удалось проверить или запустить позиции.', 'e');
  } finally {
    if (requestId === openRequestId) state.loader = false;
  }
};

/** Передаёт результат родительской таблице после успешного создания заказа. */
const endResult = (
  res: ModelStockOrder | null,
  submittedRows: IStartProductionModalRow[],
  requestId: number
): void => {
  if (!res) return showMessage('', 'Произошла ошибка...', 'e');
  showMessage('', `Заказ отправлен в производство`, 's');

  const results: TModalStartProductionSave<any>[] = submittedRows;
  emit('unmount-save', results);

  if (requestId === openRequestId) unmountCloseModal();
};

const { startThisTour } = useTour(
  'modal-start-production-tour',
  modalStartProductionTour
);
</script>

<style scoped>
.modal-start-production__section,
.modal-start-production__block {
  display: flex;
  flex-direction: column;
}

.modal-start-production__section {
  gap: 20px;
}

.modal-start-production__info {
  display: flex;
  gap: 10px;

  margin: 0;
  color: var(--text-brand);
  font-size: 18px;
}

.modal-start-production__info span {
  color: var(--text-primary);
}

.modal-start-production__block {
  gap: 10px;
}

.modal-start-production__block:has(.modal-start-production__info) {
  gap: 15px;
}

.modal-start-production__block-title {
  color: var(--text-primary);
  margin: 0;
  font-size: 18px;
}

.modal-start-production__table {
  color: var(--text-primary);
  max-height: calc(100vh - 472px);
}

th.modal-start-production__th {
  height: 66px;
  hyphens: auto;
  overflow-wrap: break-word;
}
.modal-start-production__th_designation {
  width: 140px;
}

.modal-start-production__th_name {
  width: 180px;
}

th.modal-start-production__th_date {
  hyphens: none;
  width: 240px;
}

th.modal-start-production__th_count {
  width: 80px;
}

.modal-start-production__tooltip {
  display: -webkit-box;
  max-width: 100%;
  width: initial;
  hyphens: auto;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow-wrap: anywhere;
  overflow: hidden;
}

th.modal-start-production__th_recomendation {
  width: 80px;
}

.modal-start-production__th_quantity {
  width: 85px;
}

td.modal-start-production__td {
  hyphens: auto;
  word-wrap: break-word;
  --td-vertical-padding: 4.5px;
}

.modal-start-production__td_center {
  text-align: center;
}

fieldset.modal-start-production__input.minor {
  width: 100%;
}

.modal-start-production__buttons {
  display: flex;
  justify-content: center;
  gap: 20px;
}

:deep(.date-picker-yui-kit__header-btn .button-yui-kit) {
  padding: 0;
  min-height: fit-content;
}

.modal-shipments-to-ized__copy {
  cursor: pointer;
}

.modal-start-production__wrapper {
  display: flex;
  justify-content: center;
}
</style>
