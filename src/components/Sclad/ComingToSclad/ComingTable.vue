<template>
  <YTableNew class="coming-table" @unmount-scroll="unmountScroll">
    <template #head>
      <YHeadTableRowNew class="coming-table__head-row">
        <YTableTh class="coming-table__th coming-table__th_checkbox">
          <div class="coming-table__wrapper">
            <YCheckbox
              class="coming-table__checkbox"
              v-model="state.isAllSelected"
              size="small"
              :disabled="!isTotalAvailable"
              @change="handleChangeAllSelected"
            />
          </div>
        </YTableTh>

        <YTableTh class="coming-table__th coming-table__th_popover" />

        <YTableTh class="coming-table__th coming-table__th_designation">
          Обозначение
        </YTableTh>

        <YTableTh class="coming-table__th coming-table__th_name">
          Наименование
        </YTableTh>

        <YTableTh v-if="isCbed" class="coming-table__th coming-table__th_type">
          Тип
        </YTableTh>

        <YTableTh class="coming-table__th coming-table__th_counts">
          Заказано/ Сделано/ Осталось
        </YTableTh>

        <YTableTh class="coming-table__th coming-table__th_count-parish">
          Кол-во на приход
        </YTableTh>

        <YTableTh class="coming-table__th coming-table__th_max">
          Макс. доступное по отметкам
        </YTableTh>

        <YTableTh class="coming-table__th coming-table__th_procent">
          Процент готовности
        </YTableTh>

        <YTableTh class="coming-table__th coming-table__th_plane">
          План. дата прихода
        </YTableTh>
      </YHeadTableRowNew>
    </template>

    <template #search>
      <YSearch
        class="coming-table__search"
        show-history
        @enter="unmountSearch"
        @choosed="unmountSearch"
      />
    </template>

    <template #body>
      <YTableRowNew
        v-for="coming in state.comings"
        :key="coming.id"
        class="coming-table__row"
        :class="{ 'coming-table__row_disabled': !coming.maxCreateKol }"
        @click="handleChangeSelected(coming, !coming.isSelected)"
      >
        <YTableTd class="coming-table__td">
          <div class="coming-table__wrapper">
            <YCheckbox
              v-model="coming.isSelected"
              class="coming-table__checkbox"
              size="small"
              :disabled="!coming.maxCreateKol"
              @change="isSelected => handleChangeSelected(coming, isSelected)"
              @click.stop
            />
          </div>
        </YTableTd>

        <YTableTd
          class="coming-table__td"
          @click.stop="togglePopover(coming.id, $event)"
        >
          <div class="coming-table__wrapper">
            <YPopover
              :is-show="statePopover.popoverOpen[coming.id]"
              :options="coming.popover"
              tooltip="Заказы"
              class="coming-table__popver"
              @click.stop
              @close="closePopover(coming.id)"
            />
          </div>
        </YTableTd>

        <!-- Обозначение -->
        <YTableTd class="coming-table__td">
          {{ coming.designation }}
        </YTableTd>

        <!-- Наименование -->
        <YTableTd
          class="coming-table__td coming-table__td_link"
          @click.stop="handleClickName(coming)"
        >
          {{ coming.name }}
        </YTableTd>

        <!-- Тип -->
        <YTableTd v-if="isCbed" class="coming-table__td">
          <YBadges
            :text="$t(`entityType.${coming.type}`)"
            type="contrast-blue"
          />
        </YTableTd>

        <!-- Заказано/ Сделано/ Осталось -->
        <YTableTd class="coming-table__td">
          {{ coming.kolvo_shipments }} | {{ coming.kolvo_create }} |
          {{ moreMinusNum(coming.kolvo_shipments - coming.kolvo_create || 0) }}
        </YTableTd>

        <!-- Кол-во/ План приход -->
        <YTableTd
          v-if="isMetalloworking"
          class="coming-table__td coming-table__td_input"
        >
          <YInputNumber
            class="coming-table__input minor"
            size="small"
            :disabled="isCbed"
            :max="coming.maxCreateKol"
            :min="coming.maxCreateKol ? 1 : 0"
            v-model="coming.countParish"
            @click.stop
          />
        </YTableTd>

        <YTableTd
          v-if="isCbed"
          class="coming-table__td coming-table__td_center coming-table__td_link"
          @click.stop="handleClickOnParish(coming)"
        >
          {{ coming.countParish }}
        </YTableTd>

        <!-- Макс. доступное по отметкам -->
        <YTableTd class="coming-table__td coming-table__td_center">
          {{ coming.maxCreateKol }}
        </YTableTd>

        <!-- Процент готовности -->
        <YTableTd class="coming-table__td">
          <div class="coming-table__wrapper coming-table__wrapper_percent">
            <YCircularProgress :percent="precentWorksAsOperation(coming)" />

            <div class="coming-table__percent">
              {{ precentWorksAsOperation(coming) }}%
            </div>
          </div>
        </YTableTd>

        <!-- План. дата прихода -->
        <YTableTd class="coming-table__td">
          {{ compareShipmentWorkingDate(coming) }}
        </YTableTd>
      </YTableRowNew>

      <Teleport to="body">
        <ModalShipmentsToIzed
          v-if="state.keyOrders"
          :id="state.selectedId"
          :key="state.keyOrders"
          :type="state.selectedType"
        />

        <ModalDetal
          v-if="state.isShowDetal"
          :id="state.selectedEntytId"
          @unmount="unmountCloseModal"
        />

        <ModalProduct
          v-if="state.isShowProduct"
          :id="state.selectedEntytId"
          @unmount="unmountCloseModal"
        />

        <ModalCbed
          v-if="state.isShowCbed"
          :id="state.selectedEntytId"
          @unmount="unmountCloseModal"
        />

        <ModalKitsList
          :assembly-id="state.selectedId"
          :max-create-quantity="state.selectedMaxCreateKol"
          :open="state.isShowKitsAssembled"
          @unmount-close="unmountCloseModal"
          @unmount-save="unmountSaveKits"
        />
      </Teleport>
    </template>
  </YTableNew>
</template>

<script setup lang="ts">
import ModalDetal from '@/components/BaseDetal/ModalDetal.vue';
import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';
import ModalCbed from '@/components/CbEd/ModalCbed.vue';
import {
  IComingTableProps,
  IComingTableEmit,
  IComingWithPopover,
  IComing,
  IKitAssemble
} from '@/components/Sclad/ComingToSclad/interfaces/interfaces';
import ModalKitsList from '@/components/Sclad/ComingToSclad/ModalKitsList.vue';
import ModalShipmentsToIzed from '@/components/Sclad/ModalShipmentsToIzed.vue';
import usePopover from '@/extensions/popover/use-popover';
import { showMessage } from '@/utils';
import {
  compareShipmentWorkingDate,
  EntityTypes,
  moreMinusNum,
  precentWorksAsOperation,
  WaybilTypeComingEnums
} from '@sep-erp-server/zod-shared';
import { random } from 'lodash';
import { computed, onMounted, reactive, watch } from 'vue';

defineOptions({
  name: 'ComingTable'
});

const { togglePopover, state: statePopover, closePopover } = usePopover();

const isTotalAvailable = computed(() =>
  state.comings.some(coming => Boolean(coming.maxCreateKol))
);

const isCbed = computed(() => props.type === WaybilTypeComingEnums.cbed);
const isMetalloworking = computed(
  () => props.type === WaybilTypeComingEnums.metal
);

const props = defineProps<IComingTableProps>();
const emit = defineEmits<IComingTableEmit>();

const state = reactive<{
  comings: IComingWithPopover[];
  isAllSelected: boolean;
  isShowOrders: boolean;
  isShowDetal: boolean;
  isShowProduct: boolean;
  isShowCbed: boolean;
  isShowKitsAssembled: boolean;
  selectedId: number | null;
  selectedEntytId: number | null;
  selectedType: EntityTypes;
  selectedIds: number[];
  selectedMaxCreateKol: number;
  keyOrders: number;
}>({
  comings: [],
  isAllSelected: false,
  isShowOrders: false,
  isShowDetal: false,
  isShowCbed: false,
  isShowProduct: false,
  selectedId: null,
  selectedEntytId: null,
  keyOrders: null,
  selectedType: EntityTypes.detal,
  selectedIds: [],
  isShowKitsAssembled: false,
  selectedMaxCreateKol: 0
});

const unmountSearch = (value: string): void => {
  emit('unmount-search', value);
};

const unmountScroll = (event: Event): void => {
  emit('unmount-scroll', event);
};

const unmountCloseModal = (): void => {
  state.isShowDetal = false;
  state.selectedEntytId = null;
  state.isShowCbed = false;
  state.isShowProduct = false;
  state.isShowKitsAssembled = false;
};

/**
 * Обрабатывает сохранение наборов сборки
 */
const unmountSaveKits = (kits: IKitAssemble[]): void => {
  console.log(kits);
};

watch(
  [() => props.comings, () => props.hideIds],
  () => {
    init();
  },
  {
    deep: true
  }
);

const handleClickOrders = (coming: IComing): void => {
  state.selectedId = coming.entityId;
  state.selectedType = coming.type;
  state.isShowOrders = true;
  state.keyOrders = random(1, 999);
};

const handleClickName = (coming: IComingWithPopover): void => {
  state.selectedEntytId = coming.entityId;
  switch (coming.type) {
    case EntityTypes.detal:
      state.isShowDetal = true;
      break;

    case EntityTypes.cbed:
      state.isShowCbed = true;
      break;

    case EntityTypes.product:
      state.isShowProduct = true;
      break;

    default:
      break;
  }
  state.isShowDetal = true;
};

/**
 * Обрабатывает клик на количество при сборках
 * @param id
 */
const handleClickOnParish = (coming: IComing): void => {
  if (coming.maxCreateKol > 0) {
    state.selectedId = coming.id;
    state.selectedMaxCreateKol = coming.maxCreateKol;
    state.isShowKitsAssembled = true;
  } else {
    showMessage('', 'У сборки нет кол-ва на приход', 'i');
  }
};

const handleChangeAllSelected = (isSelected: boolean): void => {
  state.isAllSelected = isSelected;

  state.comings = state.comings.map(coming => ({
    ...coming,
    isSelected: coming.maxCreateKol ? isSelected : false
  }));

  if (isSelected) {
    const permittedComings = state.comings.filter(coming => coming.isSelected);
    emit('unmount-select', permittedComings);
  } else {
    emit('unmount-select', []);
  }
};

const handleChangeSelected = (
  coming: IComingWithPopover,
  isSelected: boolean
): void => {
  if (coming.maxCreateKol) {
    coming.isSelected = isSelected;
    setAllSelected();

    console.log(coming);

    const selectedComings = state.comings.filter(coming => coming.isSelected);
    emit('unmount-select', selectedComings);
  }
};

const setAllSelected = (): void => {
  if (state.comings.length === 0) {
    state.isAllSelected = false;
    return;
  }
  state.isAllSelected = state.comings.every(coming => coming.isSelected);
};

const getComings = (): IComingWithPopover[] => {
  const showingComings = props.comings.filter(
    coming => !props.hideIds.includes(coming.id)
  );

  const result: IComingWithPopover[] = showingComings.map(coming => ({
    ...coming,
    popover: [
      {
        value: 'Заказы',
        function: () => {
          handleClickOrders(coming);
        }
      }
    ]
  }));

  return result;
};

const init = (): void => {
  // Получаем уже отмеченные элементы
  const selectedIds = state.comings
    .filter(coming => coming.isSelected)
    .map(coming => coming.id);

  // получаем новые элементы
  state.comings = getComings();

  // если среди новых есть старые отмеченные элементы, то выставляем им значения выбора
  state.comings = state.comings.map(coming => {
    const isSelected = selectedIds.includes(coming.id);
    return {
      ...coming,
      isSelected
    };
  });

  setAllSelected();
  const permittedComings = state.comings.filter(coming => coming.isSelected);
  emit('unmount-select', permittedComings);
};

onMounted(() => {
  init();
});
</script>

<style scoped>
:deep(.scroll-wrapper__slot) {
  background-color: var(--white);
}

.coming-table {
  color: var(--black3);
}

th.coming-table__th {
  line-height: 100%;
  height: 66px;

  --th-horizontal-padding: 4px;
}
.coming-table__th_checkbox {
  width: 52px;
}

.coming-table__th_popover {
}

.coming-table__th_designation,
.coming-table__th_counts,
.coming-table__th_plane {
  width: 120px;
}

.coming-table__th_name {
  width: 318px;
}

.coming-table__th_type {
  width: 90px;
}

.coming-table__th_count-parish {
  width: 115px;
}

.coming-table__th_max,
.coming-table__th_procent {
  width: 100px;
}

.coming-table__wrapper {
  display: flex;
  justify-content: center;
}

.coming-table__wrapper_percent {
  gap: 10px;
}

.coming-table__percent {
  min-width: 4.7ch;
}

.coming-table__checkbox {
}

.coming-table__search {
}

.coming-table__row {
}

.coming-table .coming-table__row_disabled {
  cursor: inherit;
}

.coming-table__td {
  --td-vertical-padding: 11px;
  hyphens: auto;
  word-wrap: break-word;
}

.coming-table__td_input {
  --td-vertical-padding: 4.5px;
}

.coming-table__td_center {
  text-align: center;
}

.coming-table__td_link {
  color: var(--blue20);
  text-decoration: underline;
  text-decoration-skip-ink: none;
  text-underline-offset: 3px;
  cursor: pointer;
}

.coming-table__popver {
}

.coming-table__input {
  width: 100%;
}
</style>
