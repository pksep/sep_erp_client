<template>
  <ModalRight
    v-bind="props"
    class="modal-start-production"
    width="870px"
    @unmount-close="unmountCloseModal"
    data-tour-id="ModalStartProduction-Main"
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
                    <YCalendar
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
            :placeholder="$t('startProduction.textarea.placeholder')"
            data-tour-id="ModalStartProduction-Field-Pole1-1"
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
          type="outline"
          autofocus
          @click="unmountCloseModal"
          data-tour-id="ModalStartProduction-Button-StartproductionButtonsCancel-1"
        >
          {{ $t('startProduction.buttons.cancel') }}
        </YButton>

        <YButton
          v-permission-disabled="props.actionPermission"
          class="modal-start-production__button"
          data-testid="ModalStartProduction-ComplectationTable-InProduction"
          :disabled="state.loader"
          @click="start"
          data-tour-id="ModalStartProduction-Button-StartproductionButtonsIntoproduction-2"
        >
          {{ $t('startProduction.buttons.intoProduction') }}
        </YButton>
      </div>
    </template>
  </ModalRight>
</template>
<script setup lang="ts">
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
  TModalStartProductionSave
} from '@/components/Sclad/interfaces/interfaces';
import { showMessage } from '@/utils';
import { dateToTimestampFormat } from '@pksep/zod-shared';
import ModalRight from '@/UI/ModalRight.vue';
import { copyToClipboard } from '@/utils/copy-to-clipboard';
import { getLocalDate } from '@/utils/date/date-to-locale';
import TableNameCell from '@/UI/Table/TableNameCell.vue';

const stockOrderStore = useStockOrderStore();
const emit = defineEmits<IModalStartProductionEmit>();

const props = withDefaults(defineProps<IModalStartProductionProps>(), {});

const state = reactive({
  date_order: getLocalDate(new Date()),
  number_order: '',
  description: '',

  komplect: [],
  loader: false,
  description_loader: '',
  search: ''
});

const unmountCloseModal = (): void => {
  emit('unmount-close');
};

watch(
  () => props.open,
  async () => {
    if (!props.parametrs) return unmountCloseModal();

    state.komplect = props.parametrs.izd.map(parametr => ({
      /**
       * @todo Упразднить my_kolvo как будет переработана последняя сущность использующая my_kolvo
       * my_kolvo -> myQuantity
       * @date 15.05.2025
       */
      ...parametr,
      myQuantity: parametr.myQuantity || parametr.my_kolvo || 0,
      recommendedBalance: parametr.myQuantity || parametr.quantity || 0,
      shipmentsCount: parametr.shipments_kolvo || parametr.shipmentsCount || 0,
      minRemaining: parametr.min_remaining || parametr.minRemaining || 0,
      requiredDate: null
    }));

    const count =
      (await stockOrderStore.fetchStockOrdersCount()) || new Date().getTime();

    state.number_order =
      state.date_order.slice(state.date_order.length - 2) + '-' + (+count + 1);
  }
);

const changeKolvo = (idx, value): void => {
  if (Number(value) > 0)
    return showMessage(
      '',
      '',
      'Указанное количество неверно, для запуска в производство',
      'w'
    );
  state.komplect[idx].my_kolvo = value;
};

const handleChangePositionDate = (
  value: Date | null,
  izd: {
    requiredDate: Date | null;
  }
): void => {
  izd.requiredDate = value;
};

const start = async (): Promise<void> => {
  if (!props.parametrs || !props.parametrs.izd)
    return showMessage('', 'Сначала выберите изделие', 'w');

  const workersData = {
    date_order: dateToTimestampFormat(state.date_order),
    number_order: state.number_order,
    description: state.description,
    type: props.parametrs.type
  };
  const data = {};
  const working = [];

  for (const komplect of state.komplect) {
    // если количество не выбрано, то пропускаем
    if (komplect.myQuantity < 1) continue;

    data['my_kolvo'] = Number(komplect.myQuantity);
    data['shipments_kolvo'] = komplect.shipments_kolvo;
    data['warehouseReadinessDate'] = komplect.requiredDate;

    working.push({
      ...data,
      object_id: komplect.id
    });
  }

  if (!working.length)
    return showMessage('', 'Комплектация не определена', 'w');

  state.loader = true;
  try {
    const res = await stockOrderStore.fetchCreateDeficitStockOrder({
      workersComplect: working,
      workersData
    });
    endResult(res);
  } catch {
    // Сообщение о 403 и других HTTP-ошибках показывает общий API-перехватчик.
  } finally {
    state.loader = false;
  }
};

const endResult = async (res): Promise<void> => {
  if (!res) return showMessage('', 'Произошла ошибка...', 'e');
  showMessage('', `Заказ отправлен в производство`, 's');

  const results: TModalStartProductionSave<any>[] = state.komplect;
  emit('unmount-save', results);
  unmountCloseModal();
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

.modal-start-production__textarea textarea {
  height: 140px;
}

.modal-shipments-to-ized__copy {
  cursor: pointer;
}

.modal-start-production__wrapper {
  display: flex;
  justify-content: center;
}
</style>
