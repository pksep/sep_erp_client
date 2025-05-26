<template>
  <YTableNew class="coming-to-sclad-table" @unmount-scroll="unmountScroll">
    <template #head>
      <YHeadTableRowNew class="coming-to-sclad-table__head-row">
        <YTableTh
          class="coming-to-sclad-table__th coming-to-sclad-table__th_popover"
        />

        <YTableTh
          class="coming-to-sclad-table__th coming-to-sclad-table__th_number"
        >
          №
        </YTableTh>

        <YTableTh
          class="coming-to-sclad-table__th coming-to-sclad-table__th_number-waybill"
        >
          {{ $t('comingToSclad.table.headers.numberWaybill') }}
        </YTableTh>

        <YTableTh
          class="coming-to-sclad-table__th coming-to-sclad-table__th_date-arrival"
        >
          {{ $t('comingToSclad.table.headers.dateArrival') }}
        </YTableTh>

        <YTableTh
          class="coming-to-sclad-table__th coming-to-sclad-table__th_number-order"
        >
          {{ $t('comingToSclad.table.headers.numberOrder') }}
        </YTableTh>

        <YTableTh
          class="coming-to-sclad-table__th coming-to-sclad-table__th_provider"
        >
          {{ $t('comingToSclad.table.headers.provider') }}
        </YTableTh>

        <YTableTh
          class="coming-to-sclad-table__th coming-to-sclad-table__th_cause"
        >
          {{ $t('comingToSclad.table.headers.cause') }}
        </YTableTh>

        <YTableTh
          class="coming-to-sclad-table__th coming-to-sclad-table__th_sum"
        >
          {{ $t('comingToSclad.table.headers.sum') }}
        </YTableTh>
      </YHeadTableRowNew>
    </template>

    <template #search>
      <YSearch
        class="coming-to-sclad-table__search"
        show-history
        :placeholder="$t('comingToSclad.table.search.placeholder')"
        @enter="unmountSearch"
        @choosed="unmountSearch"
      />
    </template>

    <template #body>
      <template v-for="(waybill, idx) in state.waybills" :key="waybill.id">
        <ComingToScladTooltip :product="waybill.product">
          <template #default="{ handleMouseDown, handleMouseLeave }">
            <YTableRowNew
              class="coming-to-sclad-table__row"
              @mousedown="handleMouseDown"
              @mouseleave="handleMouseLeave"
            >
              <YTableTd class="coming-to-sclad-table__td" @mousedown.stop>
                <div class="coming-to-sclad-table__wrapper">
                  <YPopover
                    class="coming-to-sclad-table__popover"
                    :tooltip="$t('comingToSclad.table.tooltips.popover')"
                    :options="waybill.popover"
                  />
                </div>
              </YTableTd>

              <!-- Номер -->
              <YTableTd
                class="coming-to-sclad-table__td coming-to-sclad-table__td_center"
              >
                {{ idx + 1 }}
              </YTableTd>

              <!-- № Накладной -->
              <YTableTd class="coming-to-sclad-table__td">
                {{ waybill.name }}
              </YTableTd>

              <!-- Дата прихода -->
              <YTableTd class="coming-to-sclad-table__td">
                {{ waybill.arrivalDate }}
              </YTableTd>

              <!-- № Заказа -->
              <YTableTd class="coming-to-sclad-table__td">
                {{ waybill.name }}
              </YTableTd>

              <!-- Поставщик -->
              <YTableTd class="coming-to-sclad-table__td">
                <div class="coming-to-sclad-table__wrapper">
                  <YBadges
                    class="coming-to-sclad-table__badges"
                    disabled
                    :text="waybill.provider"
                    :type="waybill.providerType"
                  />
                </div>
              </YTableTd>

              <!-- Основание -->
              <YTableTd class="coming-to-sclad-table__td">
                {{ waybill.cause }}
              </YTableTd>

              <!-- Сумма,руб -->
              <YTableTd
                class="coming-to-sclad-table__td coming-to-sclad-table__td_center"
              >
                {{ waybill.sum }}
              </YTableTd>
            </YTableRowNew>
          </template>
        </ComingToScladTooltip>
      </template>

      <ModalDescription
        :key="state.keyDescription"
        :open-modal="state.isShowDescrtiptionModal"
        @unmount="unmountCloseDescription"
        :parametrs="state.description"
        :data-testid="`ComingToSclad-Modal-Description${state.keyDescription}`"
      />
    </template>
  </YTableNew>
</template>

<script setup lang="ts">
import ComingToScladTooltip from '@/components/Sclad/ComingToSclad/ComingToScladTooltip.vue';
import {
  IComingToScladTable,
  IComingToScladTableEmit,
  IComingToScladWaybill,
  TComingToScladWaybillProvider
} from '@/components/Sclad/ComingToSclad/interfaces/interfaces';
import useTransate from '@/extensions/use-translate';
import ModalDescription from '@/UI/ModalDescription.vue';
import { dateToFormat, ModelWaybill } from '@sep-erp-server/zod-shared';
import { random } from 'lodash';
import { onMounted, reactive, watch } from 'vue';

defineOptions({
  name: 'ComingToScladTable'
});

const { $tt } = useTransate();
const props = defineProps<IComingToScladTable>();
const emit = defineEmits<IComingToScladTableEmit>();

const state = reactive<{
  waybills: IComingToScladWaybill[];
  description: string;
  keyDescription: number;
  isShowDescrtiptionModal: boolean;
}>({
  waybills: [],
  description: '',
  keyDescription: random(1, 999),
  isShowDescrtiptionModal: false
});

const unmountCloseDescription = (): void => {
  state.isShowDescrtiptionModal = false;
};

const unmountSearch = (value: string): void => {
  emit('unmount-search', value);
};

const unmountScroll = (event: Event): void => {
  emit('unmount-scroll', event);
};

watch(
  () => props.waybills,
  () => {
    init();
  }
);

const handleOpenDesciption = (description: string): void => {
  state.description = description;
  state.keyDescription = random(1, 999);
  state.isShowDescrtiptionModal = true;
};

const getWaybills = (): IComingToScladWaybill[] => {
  const result: IComingToScladWaybill[] = props.waybills.map(waybill => {
    const popover = [
      {
        value: $tt('comingToSclad.table.popover.note'),
        function: () => {
          handleOpenDesciption(waybill.description);
        }
      }
    ];

    const arrivalDate = waybill.createdAt
      ? dateToFormat(waybill.createdAt)
      : '-';

    const cause = waybill.documents.length ? waybill.documents[0].name : '';

    const [provider, providerType] = getProvider(waybill);

    const sum = getSum(waybill);

    return {
      ...waybill,
      popover,
      arrivalDate,
      cause,
      provider,
      providerType,
      sum
    };
  });

  return result;
};

const getProvider = (
  waybill: ModelWaybill
): [string, TComingToScladWaybillProvider] => {
  let provider = $tt('comingToSclad.table.providers.warehouse');
  let providerType: TComingToScladWaybillProvider = 'default';

  switch (waybill.type_сoming) {
    case 'Металлообработка':
      provider = $tt('comingToSclad.table.providers.metalloworking');
      providerType = 'blue';
      break;

    case 'Сборка':
      provider = $tt('comingToSclad.table.providers.metalloworking');
      providerType = 'blue';
      break;

    default:
      provider = '';
      providerType = 'default';
      break;
  }

  return [provider, providerType];
};

const getSum = (waybill: ModelWaybill): string => {
  const product = waybill.product;

  if (!product) return '';

  let count = 0;
  const pars = product;
  for (const prod of pars) {
    count = count + Number(prod.kol) * Number(prod.sum);
  }
  return count.toString();
};

const init = (): void => {
  state.waybills = getWaybills();
};

onMounted(() => {
  init();
});
</script>

<style scoped>
.coming-to-sclad-table {
}
.coming-to-sclad-table__head-row {
}

.coming-to-sclad-table__th {
}

.coming-to-sclad-table__wrapper {
  display: flex;
  justify-content: center;
}

.coming-to-sclad-table__row {
}

.coming-to-sclad-table__search {
  max-width: 655px;
}

.coming-to-sclad-table__td {
  --td-vertical-padding: 11.5px;
}

.coming-to-sclad-table__td_center {
  text-align: center;
}

.coming-to-sclad-table__th_popover {
  width: 28px;
}

.coming-to-sclad-table__th_number {
  width: 65px;
}

.coming-to-sclad-table__th_number-waybill {
  width: 200px;
}

.coming-to-sclad-table__th_date-arrival {
  width: 120px;
}

.coming-to-sclad-table__th_number-order {
  width: 200px;
}

.coming-to-sclad-table__th_provider {
  width: 146px;
}

.coming-to-sclad-table__th_cause {
  width: 352px;
}

.coming-to-sclad-table__th_sum {
  width: 120px;
}
</style>
