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
        <ComingToScladTooltip
          :product="waybill.waybill_product"
          :type="waybill.type_сoming"
        >
          <template #default="{ handleMouseEnter, handleMouseLeave }">
            <YTableRowNew
              class="coming-to-sclad-table__row"
              @mouseenter="handleMouseEnter"
              @mouseleave="handleMouseLeave"
              @dblclick="handleDblclick(waybill)"
            >
              <YTableTd
                class="coming-to-sclad-table__td"
                @mousedown.stop
                @click.stop="togglePopover(waybill.id, $event)"
              >
                <div class="coming-to-sclad-table__wrapper">
                  <YPopover
                    :is-show="statePopover.popoverOpen[waybill.id]"
                    class="coming-to-sclad-table__popover"
                    :tooltip="$t('comingToSclad.table.tooltips.popover')"
                    :options="waybill.popover"
                    @close="closePopover"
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
                <YBadges
                  class="coming-to-sclad-table__badges"
                  disabled
                  :text="waybill.providerName"
                  :type="waybill.providerType"
                />
              </YTableTd>

              <!-- Основание -->
              <YTableTd
                class="coming-to-sclad-table__td coming-to-sclad-table__td_link"
                @click.stop="handleOpenFile(waybill.titleFile)"
                @mousedown="handleMouseDownCause($event, waybill.titleFile)"
              >
                {{ waybill.titleFile?.name }}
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

      <Teleport to="body">
        <ModalDescription
          :open="state.isShowDescrtiptionModal"
          @unmount-close="unmountCloseDescription"
          :parametrs="state.description"
          :data-testid="`ComingToSclad-Modal-Description${state.keyDescription}`"
        />

        <ModalUpComing
          :open="state.isShowUpComingModal"
          :order="state.dblclickWaybill"
          @unmount-close="unmountCloseUpComing"
        />

        <ModalOpenFile
          :parametrs="state.itemFiles"
          v-if="state.itemFiles"
          :key="state.keyWhenModalGenerateFileOpen"
          :data-testid="`ComingToSclad-Modal-OpenFile${state.keyWhenModalGenerateFileOpen}`"
        />
      </Teleport>
    </template>
  </YTableNew>
</template>

<script setup lang="ts">
import ModalOpenFile from '@/components/FileBase/ModalOpenFile.vue';
import ComingToScladTooltip from '@/components/Sclad/ComingToSclad/ComingToScladTooltip.vue';
import useComingToSclad from '@/components/Sclad/ComingToSclad/extensions/use-coming-to-sclad';
import {
  IComingToScladTable,
  IComingToScladTableEmit,
  IComingToScladWaybillWithActions
} from '@/components/Sclad/ComingToSclad/interfaces/interfaces';
import ModalUpComing from '@/components/Sclad/ComingToSclad/ModalUpComing.vue';
import usePopover from '@/extensions/popover/use-popover';
import useTransate from '@/extensions/use-translate';
import ModalDescription from '@/UI/ModalDescription.vue';
import { ModelDocuments, ModelWaybill } from '@sep-erp-server/zod-shared';

import { random } from 'lodash';
import { onMounted, reactive, watch } from 'vue';

defineOptions({
  name: 'ComingToScladTable'
});

const { $tt } = useTransate();
const { getWaybills } = useComingToSclad();
const { state: statePopover, togglePopover, closePopover } = usePopover();
const props = defineProps<IComingToScladTable>();
const emit = defineEmits<IComingToScladTableEmit>();

const state = reactive<{
  waybills: IComingToScladWaybillWithActions[];
  description: string;
  keyDescription: number;
  keyWhenModalGenerateFileOpen: number;
  dblclickWaybill: ModelWaybill | null;
  isShowDescrtiptionModal: boolean;
  isShowUpComingModal: boolean;
  itemFiles: ModelDocuments | null;
}>({
  waybills: [],
  dblclickWaybill: null,
  description: '',
  keyDescription: random(1, 999),
  keyWhenModalGenerateFileOpen: random(1, 999),
  isShowDescrtiptionModal: false,
  isShowUpComingModal: false,
  itemFiles: null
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

const unmountCloseUpComing = (): void => {
  state.isShowUpComingModal = false;
  state.dblclickWaybill = null;
};

watch(
  () => props.waybills,
  () => {
    init();
  },
  {
    deep: true
  }
);

const handleOpenDesciption = (description: string): void => {
  state.description = description;
  state.keyDescription = random(1, 999);
  state.isShowDescrtiptionModal = true;
};

const handleOpenFile = (file: ModelDocuments): void => {
  state.itemFiles = file;
  state.keyWhenModalGenerateFileOpen = random(1, 999);
};

const handleDblclick = (waybill: ModelWaybill): void => {
  state.isShowUpComingModal = true;
  state.dblclickWaybill = waybill;
};

/**
 * Обрабатывает нажатие мыши на ячейку с основанием.
 * Если файл есть, то прерываем всплытие событий для того, чтобы не показывать подсказку
 * @param {Event} event
 * @param {ModelDocuments | null} file
 */
const handleMouseDownCause = (
  event: Event,
  file?: ModelDocuments | null
): void => {
  if (file) {
    event.stopPropagation();
  }
};

const getWaybillsWithActions = (): IComingToScladWaybillWithActions[] => {
  const waybills = getWaybills(props.waybills);
  const result: IComingToScladWaybillWithActions[] = waybills.map(waybill => {
    const popover = [
      {
        value: $tt('comingToSclad.table.popover.note'),
        function: () => {
          handleOpenDesciption(waybill.description);
        }
      }
    ];

    return {
      ...waybill,
      popover
    };
  });

  return result;
};

const init = (): void => {
  state.waybills = getWaybillsWithActions();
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
  height: 66px;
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
  --td-vertical-padding: 9.5px;
  hyphens: auto;
  overflow-wrap: break-word;
}

.coming-to-sclad-table__td_link {
  color: var(--blue20);
  text-decoration: underline;
  text-underline-offset: 3px;
  text-decoration-skip-ink: none;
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
  width: 196px;
}

.coming-to-sclad-table__th_provider {
  width: 150px;
}

.coming-to-sclad-table__th_cause {
  width: 350px;
}

.coming-to-sclad-table__th_sum {
  width: 120px;
}
</style>
