<template>
  <YTableNew
    class="coming-to-sclad-table"
    :data-testid="dataTestid"
    @unmount-scroll="unmountScroll"
  >
    <template #head>
      <YHeadTableRowNew
        class="coming-to-sclad-table__head-row"
        :data-testid="`${dataTestid}-HeadRow`"
      >
        <YTableTh
          class="coming-to-sclad-table__th coming-to-sclad-table__th_popover"
          :data-testid="`${dataTestid}-HeadRow-ThPopover`"
        />

        <YTableTh
          class="coming-to-sclad-table__th coming-to-sclad-table__th_number"
          :data-testid="`${dataTestid}-HeadRow-ThNumber`"
        >
          №
        </YTableTh>

        <YTableTh
          class="coming-to-sclad-table__th coming-to-sclad-table__th_number-waybill"
          :data-testid="`${dataTestid}-HeadRow-ThNumberWaybill`"
        >
          {{ $t('comingToSclad.table.headers.numberWaybill') }}
        </YTableTh>

        <YTableTh
          class="coming-to-sclad-table__th coming-to-sclad-table__th_date-arrival"
          :data-testid="`${dataTestid}-HeadRow-ThDateArrival`"
        >
          {{ $t('comingToSclad.table.headers.dateArrival') }}
        </YTableTh>

        <YTableTh
          class="coming-to-sclad-table__th coming-to-sclad-table__th_number-order"
          :data-testid="`${dataTestid}-HeadRow-ThNumberOrder`"
        >
          {{ $t('comingToSclad.table.headers.numberOrder') }}
        </YTableTh>

        <YTableTh
          class="coming-to-sclad-table__th coming-to-sclad-table__th_provider"
          :data-testid="`${dataTestid}-HeadRow-ThProvider`"
        >
          {{ $t('comingToSclad.table.headers.provider') }}
        </YTableTh>

        <YTableTh
          class="coming-to-sclad-table__th coming-to-sclad-table__th_cause"
          :data-testid="`${dataTestid}-HeadRow-ThCause`"
        >
          {{ $t('comingToSclad.table.headers.cause') }}
        </YTableTh>

        <YTableTh
          class="coming-to-sclad-table__th coming-to-sclad-table__th_sum"
          :data-testid="`${dataTestid}-HeadRow-ThSum`"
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
        :data-testid="`${dataTestid}-Search`"
        @enter="unmountSearch"
        @choosed="unmountSearch"
      />
    </template>

    <template #body>
      <template v-for="(waybill, idx) in state.waybills" :key="waybill.id">
        <ComingToScladTooltip
          :product="waybill.waybill_product"
          :type="waybill.type_сoming"
          :data-testid="`${dataTestid}-Table-Body-Tooltip${idx}`"
        >
          <template #default="{ handleMouseEnter, handleMouseLeave }">
            <YTableRow
              class="coming-to-sclad-table__row"
              :data-testid="`${dataTestid}-Table-Body-Row${idx}`"
              @mouseenter="handleMouseEnter"
              @mouseleave="handleMouseLeave"
              @dblclick="handleDblclick(waybill)"
            >
              <YTableTd
                class="coming-to-sclad-table__td"
                :data-testid="`${dataTestid}-Table-Body-Row${idx}-TdPopover`"
                @mousedown.stop
                @click.stop="togglePopover(waybill.id, $event)"
              >
                <div
                  class="coming-to-sclad-table__wrapper"
                  :data-testid="`${dataTestid}-Table-Body-Row${idx}-TdPopover-Wrapper`"
                >
                  <YPopover
                    class="coming-to-sclad-table__popover"
                    :data-testid="`${dataTestid}-Table-Body-Row${idx}-TdPopover-Wrapper-Popover`"
                    :is-show="statePopover.popoverOpen[waybill.id]"
                    :tooltip="$t('comingToSclad.table.tooltips.popover')"
                    :options="waybill.popover"
                    @close="closePopover"
                  />
                </div>
              </YTableTd>

              <!-- Номер -->
              <YTableTd
                class="coming-to-sclad-table__td coming-to-sclad-table__td_center"
                :data-testid="`${dataTestid}-Table-Body-Row${idx}-TdNumber`"
              >
                {{ idx + 1 }}
              </YTableTd>

              <!-- № Накладной -->
              <YTableTd
                class="coming-to-sclad-table__td"
                :data-testid="`${dataTestid}-Table-Body-Row${idx}-TdNumberWaybill`"
              >
                {{ waybill.name }}
              </YTableTd>

              <!-- Дата прихода -->
              <YTableTd
                class="coming-to-sclad-table__td"
                :data-testid="`${dataTestid}-Table-Body-Row${idx}-TdDateArrival`"
              >
                {{ waybill.arrivalDate }}
              </YTableTd>

              <!-- № Заказа -->
              <YTableTd
                class="coming-to-sclad-table__td"
                :data-testid="`${dataTestid}-Table-Body-Row${idx}-TdNumberOrder`"
              >
                {{ waybill.name }}
              </YTableTd>

              <!-- Поставщик -->
              <YTableTd
                class="coming-to-sclad-table__td"
                :data-testid="`${dataTestid}-Table-Body-Row${idx}-TdProvider`"
              >
                <YBadges
                  class="coming-to-sclad-table__badges"
                  disabled
                  :data-testid="`${dataTestid}-Table-Body-Row${idx}-TdProvider-Badges`"
                  :text="waybill.providerName"
                  :type="waybill.providerType"
                />
              </YTableTd>

              <!-- Основание -->
              <YTableTd
                class="coming-to-sclad-table__td coming-to-sclad-table__td_link"
                :data-testid="`${dataTestid}-Table-Body-Row${idx}-TdBase`"
                @click.stop="handleOpenFile(waybill.titleFile)"
                @mousedown="handleMouseDownCause($event, waybill.titleFile)"
              >
                {{ waybill.titleFile?.name }}
              </YTableTd>

              <!-- Сумма,руб -->
              <YTableTd
                class="coming-to-sclad-table__td coming-to-sclad-table__td_center"
                :data-testid="`${dataTestid}-Table-Body-Row${idx}-TdSum`"
              >
                {{ waybill.sum }}
              </YTableTd>
            </YTableRow>
          </template>
        </ComingToScladTooltip>
      </template>

      <Teleport to="body">
        <ModalDescription
          :open="state.isShowDescrtiptionModal"
          :parametrs="state.description"
          :data-testid="`${dataTestid}-Modal-Description`"
          @unmount-close="unmountCloseDescription"
        />

        <ModalUpComing
          :open="state.isShowUpComingModal"
          :order="state.dblclickWaybill"
          :data-testid="`${dataTestid}-Modal-UpdateComing`"
          @unmount-close="unmountCloseUpComing"
        />

        <ModalOpenFile
          v-if="state.itemFiles"
          :parametrs="state.itemFiles"
          :key="state.keyWhenModalGenerateFileOpen"
          :data-testid="`${dataTestid}-Modal-OpenFile`"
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
const props = withDefaults(defineProps<IComingToScladTable>(), {
  dataTestid: 'ComingToScladTable'
});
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
  overflow-wrap: anywhere;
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
  width: 45px;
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
