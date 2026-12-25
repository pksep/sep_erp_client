<template>
  <YTable
    class="coming-provider-table"
    data-tour-id="ComingProviderTable-Main"
    :class="{ 'coming-provider-table_empty': !state.items.length }"
    :data-testid
    @unmount-scroll="unmountScroll"
  >
    <template #head>
      <YHeadTableRow
        class="coming-provider-table__head-row"
        :data-testid="`${dataTestid}-HeadRow`"
      >
        <YTableTh
          class="coming-provider-table__th coming-provider-table__th_checkbox"
          data-tour-id="ComingProviderTable-Column-Stolbec1-1"
          :data-testid="`${dataTestid}-HeadRow-Checkbox`"
        >
          <div
            class="coming-provider-table__wrapper"
            :data-testid="`${dataTestid}-HeadRow-Checkbox-Wrapper`"
          >
            <YCheckbox
              v-model="state.isAllSelected"
              class="coming-provider-table__checkbox"
              size="small"
              :data-testid="`${dataTestid}-HeadRow-Checkbox-Wrapper-Checkbox`"
              :disabled="isAllSelectDisabled"
              @change="handleChangeAllSelected"
            />
          </div>
        </YTableTh>

        <YTableTh
          class="coming-provider-table__th coming-provider-table__th_name"
          data-tour-id="ComingProviderTable-Column-Naimenovanie-2"
          :data-testid="`${dataTestid}-HeadRow-ThName`"
        >
          Наименование
        </YTableTh>

        <YTableTh
          class="coming-provider-table__th coming-provider-table__th_image"
          data-tour-id="ComingProviderTable-Column-Izobrazhenie-3"
          :data-testid="`${dataTestid}-HeadRow-ThImage`"
        >
          Изобра&shy;жение
        </YTableTh>

        <YTableTh
          class="coming-provider-table__th coming-provider-table__th_unit"
          data-tour-id="ComingProviderTable-Column-Ei-4"
          :data-testid="`${dataTestid}-HeadRow-ThUnit`"
        >
          ЕИ
        </YTableTh>

        <YTableTh
          class="coming-provider-table__th coming-provider-table__th_count"
          data-tour-id="ComingProviderTable-Column-KolVoVZakaze-5"
          :data-testid="`${dataTestid}-HeadRow-ThCountOrdered`"
        >
          Кол-во в заказе
        </YTableTh>

        <YTableTh
          class="coming-provider-table__th coming-provider-table__th_count"
          data-tour-id="ComingProviderTable-Column-KolVoDostupn-6"
          :data-testid="`${dataTestid}-HeadRow-ThCountAvailable`"
        >
          <YTooltip
            class="coming-provider-table__tooltip"
            hint="Кол-во, доступное на приход"
            position="top-left"
            :data-testid="`${dataTestid}-HeadRow-ThCountAvailable-Tooltip`"
          >
            Кол-во,<br />доступн...
          </YTooltip>
        </YTableTh>

        <YTableTh
          class="coming-provider-table__th coming-provider-table__th_sum"
          data-tour-id="ComingProviderTable-Column-SummaRub-7"
          :data-testid="`${dataTestid}-HeadRow-ThSum`"
        >
          Сумма, руб
        </YTableTh>

        <YTableTh
          class="coming-provider-table__th coming-provider-table__th_note"
          data-tour-id="ComingProviderTable-Column-Primechanie-8"
          :data-testid="`${dataTestid}-HeadRow-ThNote`"
        >
          Примечание
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #search>
      <YSearch
        class="coming-provider-table__search"
        data-tour-id="ComingProviderTable-Filter-PoiskPoNaimenovaniyu-1"
        height="40px"
        placeholder="Поиск по наименованию"
        show-history
        :data-testid="`${dataTestid}-Search`"
        @choosed="unmountSearch"
        @enter="unmountSearch"
      />
    </template>

    <template #body>
      <YTableRow
        v-for="item in state.items"
        :key="item.id"
        class="coming-provider-table__row"
        :data-testid="`${dataTestid}-Row${item.id}`"
        @click="handleSelectItem(item, !item.isSelected)"
      >
        <YTableTd
          v-permission-disabled="getCatalogEntityViewPermission(item.type)"
          class="coming-provider-table__td"
          :data-testid="`${dataTestid}-Row${item.id}-TdCheckbox`"
        >
          <div
            class="coming-provider-table__wrapper"
            :data-testid="`${dataTestid}-Row${item.id}-TdCheckbox-Wrapper`"
          >
            <YTooltip
              class="coming-provider-table__tooltip"
              hint="Сначала выберите поставщика"
              position="top-left"
              :data-testid="`${dataTestid}-Row${item.id}-TdCheckbox-Wrapper-Tooltip`"
              :is-can-show="!isProviderSelected"
            >
              <YCheckbox
                v-model="item.isSelected"
                class="coming-provider-table__checkbox"
                size="small"
                :data-testid="`${dataTestid}-Row${item.id}-TdCheckbox-Wrapper-Checkbox`"
                :disabled="isItemDisabled(item)"
                @change="isSelected => handleSelectItem(item, isSelected)"
                @click.stop
              />
            </YTooltip>
          </div>
        </YTableTd>

        <YTableTd
          class="coming-provider-table__td"
          :data-testid="`${dataTestid}-Row${item.id}-TdName`"
          @click.stop="handleOpenModal(item)"
        >
          <div class="coming-provider-table__name-cell">
            <span class="coming-provider-table__name-link">
              {{ item.name }}
            </span>

            <div
              v-if="getVisibleAliases(item).length"
              class="coming-provider-table__aliases"
            >
              <span
                v-for="alias in getVisibleAliases(item)"
                :key="`${item.id}-${alias}`"
                class="coming-provider-table__alias-badge"
              >
                {{ alias }}
              </span>
            </div>
          </div>
        </YTableTd>

        <!-- Изображение -->
        <YTableTd
          class="coming-provider-table__td coming-provider-table__td_center"
          :data-testid="`${dataTestid}-Row${item.id}-TdImage`"
        >
          <TableImage
            class="coming-provider-table__image"
            :ava-alt="item.name"
            :ava-path="item?.ava_path"
            :data-testid="`${dataTestid}-Row${item.id}-TdImage-Image`"
          />
        </YTableTd>

        <YTableTd
          class="coming-provider-table__td coming-provider-table__td_center table__td-center"
          :data-testid="`${dataTestid}-Row${item.id}-TdUnit`"
        >
          {{ item.unitType }}
        </YTableTd>

        <YTableTd
          class="coming-provider-table__td coming-provider-table__td_center"
          :data-testid="`${dataTestid}-Row${item.id}-TdCountOrdered`"
        >
          {{ item.orderedQuantity ?? item.countParish }}
        </YTableTd>

        <YTableTd
          class="coming-provider-table__td coming-provider-table__td_center"
          :data-testid="`${dataTestid}-Row${item.id}-TdCountAvailable`"
        >
          {{ item.availableQuantity ?? item.countParish }}
        </YTableTd>

        <YTableTd
          class="coming-provider-table__td coming-provider-table__td_center"
          :data-testid="`${dataTestid}-Row${item.id}-TdSum`"
        >
          {{ item.sum }}
        </YTableTd>

        <YTableTd
          class="coming-provider-table__td"
          :data-testid="`${dataTestid}-Row${item.id}-TdNote`"
        >
          {{ item.note || '-' }}
        </YTableTd>
      </YTableRow>
    </template>
  </YTable>

  <Teleport to="body">
    <ModalEquipment
      :id="state.selectedEntityId"
      :data-testid="`${dataTestid}-ModalEquipment`"
      :open="state.isShowEquipmentModal"
      @unmount-close="handleCloseModal"
    />

    <ModalInstrumentInformation
      :id="state.selectedEntityId"
      :data-testid="`${dataTestid}-ModalInstrumentInformation`"
      :open="state.isShowInstrumentModal"
      @unmount-close="handleCloseModal"
    />

    <ModalInventaryInformation
      :id="state.selectedEntityId"
      :data-testid="`${dataTestid}-ModalInventaryInformation`"
      :open="state.isShowInventaryModal"
      @unmount-close="handleCloseModal"
    />

    <ModalMaterialInformation
      :id="state.selectedEntityId"
      :data-testid="`${dataTestid}-ModalMaterialInformation`"
      :open="state.isShowMaterialModal"
      @unmount-close="handleCloseModal"
    />
  </Teleport>
</template>

<script setup lang="ts">
import ModalEquipment from '@/components/Equipment/ModalInformation.vue';
import ModalInstrumentInformation from '@/components/Instrument/ModalInstrumentInformation.vue';
import ModalInventaryInformation from '@/components/Inventary/ModalInformation.vue';
import ModalMaterialInformation from '@/components/Materials/ModalMaterialInformation.vue';
import useComingProviderTable from '@/components/Sclad/ComingToSclad/extensions/use-coming-provider-table';
import {
  IComingProviderItemWithSelect,
  IComingProviderTableEmit,
  IComingProviderTableProps
} from '@/components/Sclad/ComingToSclad/interfaces/interfaces';
import TableImage from '@/UI/TableImage.vue';
import { RecourcesEntityEnum } from '@/utils/enums';
import { computed, onMounted, onUnmounted, reactive, watch } from 'vue';
import { useCatalogEntityPermissions } from '@/extensions/use-catalog-entity-permissions';

defineOptions({
  name: 'ComingProviderTable'
});

const { getProviderItemsComing } = useComingProviderTable();
const { canViewCatalogEntity, getCatalogEntityViewPermission } =
  useCatalogEntityPermissions();

const props = withDefaults(defineProps<IComingProviderTableProps>(), {
  provider: null,
  searchString: '',
  dataTestid: 'ComingProviderTable'
});
const emit = defineEmits<IComingProviderTableEmit>();

// выбран ли постащик
const isProviderSelected = computed(() => props.provider !== null);
// выбранные элементы
const selectedItems = computed(() =>
  state.items.filter(item => item.isSelected)
);

const selectableItems = computed(() =>
  state.items.filter(item => !isItemDisabled(item))
);

const isAllSelectDisabled = computed(
  () => !isProviderSelected.value || selectableItems.value.length === 0
);

const state = reactive<{
  items: IComingProviderItemWithSelect[];
  isAllSelected: boolean;
  isShowEquipmentModal: boolean;
  isShowInstrumentModal: boolean;
  isShowInventaryModal: boolean;
  isShowMaterialModal: boolean;
  selectedEntityId: number | null;
}>({
  items: [],
  isAllSelected: false,
  isShowEquipmentModal: false,
  isShowInstrumentModal: false,
  isShowInventaryModal: false,
  isShowMaterialModal: false,
  selectedEntityId: null
});

/**
 * Пробрасывает событие размонтирования скролла наружу.
 * @param event
 */
const unmountScroll = (event: Event): void => emit('unmount-scroll', event);

/**
 * Пробрасывает поисковое значение наружу.
 * @param value
 */
const unmountSearch = (value: string): void => emit('unmount-search', value);

const getVisibleAliases = (item: IComingProviderItemWithSelect): string[] => {
  const normalizedSearch = props.searchString?.trim().toLowerCase();

  if (!normalizedSearch) {
    return [];
  }

  const hasMatchedAlias = (item.aliases || []).some(alias =>
    alias.toLowerCase().includes(normalizedSearch)
  );

  return hasMatchedAlias ? item.aliases || [] : [];
};

watch([() => props.items, () => props.hideIds, () => props.provider], () => {
  init();
});

/**
 * Обрабатывает нажатие на строку или чекбокс
 * @param item
 * @param isSelected
 */
const handleSelectItem = (
  item: IComingProviderItemWithSelect,
  isSelected: boolean
): void => {
  if (isItemDisabled(item)) return;

  item.isSelected = isSelected;

  setAllSelected();
  emit('unmount-select', selectedItems.value);
};

const isItemDisabled = (item: IComingProviderItemWithSelect): boolean =>
  !isProviderSelected.value || Number(item.availableQuantity ?? 0) <= 0;

/**
 * Переключает выделение всех строк таблицы.
 */
const handleChangeAllSelected = (isSelected: boolean): void => {
  state.isAllSelected = isSelected;

  state.items = state.items.map(item => ({
    ...item,
    isSelected: isItemDisabled(item) ? false : isSelected
  }));

  emit('unmount-select', selectedItems.value);
};

/**
 * Открывает модальное окно информации по выбранному ресурсу.
 * @param item
 */
const handleOpenModal = (item: IComingProviderItemWithSelect): void => {
  if (!canViewCatalogEntity(item.type)) return;

  handleCloseModal();
  state.selectedEntityId = item.entityId ?? item.id;

  switch (item.type) {
    case RecourcesEntityEnum.material:
      state.isShowMaterialModal = true;
      break;

    case RecourcesEntityEnum.equipment:
      state.isShowEquipmentModal = true;
      break;

    case RecourcesEntityEnum.instrument:
      state.isShowInstrumentModal = true;
      break;

    case RecourcesEntityEnum.inventary:
      state.isShowInventaryModal = true;
      break;

    default:
      state.selectedEntityId = null;
      break;
  }
};

/**
 * Закрывает модальные окна и очищает выбранный идентификатор.
 */
const handleCloseModal = (): void => {
  state.isShowEquipmentModal = false;
  state.isShowInstrumentModal = false;
  state.isShowInventaryModal = false;
  state.isShowMaterialModal = false;
  state.selectedEntityId = null;
};

/**
 * Устанавливает состояние глобального чекбокса.
 */
const setAllSelected = (): void => {
  if (selectableItems.value.length === 0) {
    state.isAllSelected = false;
    return;
  }

  state.isAllSelected = selectableItems.value.every(item => item.isSelected);
};

/**
 * Инициализирует данные
 */
const init = (): void => {
  if (!isProviderSelected.value) {
    state.items = [];
    state.isAllSelected = false;
    emit('unmount-select', []);
    return;
  }

  const oldSelectedItems = selectedItems.value.map(item => item.id);
  state.items = getProviderItemsComing(props.items);

  // исключаем выбранные элементы
  state.items = state.items.filter(item => !props.hideIds.includes(item.id));

  state.items = state.items.map(item => ({
    ...item,
    isSelected: oldSelectedItems.includes(item.id)
  }));

  setAllSelected();
  emit('unmount-select', selectedItems.value);
};

/**
 * Инициализирует таблицу после монтирования компонента.
 */
onMounted(() => {
  init();
});

/**
 * Очищает локальное состояние при размонтировании компонента.
 */
onUnmounted(() => {
  state.items = [];
  handleCloseModal();
});
</script>

<style scoped>
.coming-provider-table {
  max-height: 532px;
  overflow-y: auto;
}

.coming-provider-table__search {
  max-width: 475px;
}

.coming-provider-table_empty:not(:focus-within) {
  /* YTable резервирует высоту для истории поиска при монтировании. */
  --scroll-wrapper-min-height: 0px !important;
  min-height: 0 !important;
}

th.coming-provider-table__th {
  height: 66px;
}

.coming-provider-table__th,
.coming-provider-table__td {
  hyphens: auto;
  overflow-wrap: anywhere;
}

.coming-provider-table__td {
  --td-vertical-padding: 2px;
}

.coming-provider-table__wrapper {
  display: flex;
  justify-content: center;
}

.table__td-center {
  justify-items: center;
}

.coming-provider-table__td_center {
  text-align: center;
}

.coming-provider-table__name-cell {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.coming-provider-table__name-link {
  color: var(--text-brand);
  text-decoration: underline;
  text-decoration-skip-ink: none;
  text-underline-offset: 3px;
}

.coming-provider-table__aliases {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  align-items: center;
}

.coming-provider-table__alias-badge {
  display: inline-flex;
  align-items: center;
  min-height: 22px;
  padding: 0 8px;
  border-radius: 6px;
  background: #f0e2ff;
  color: #8b3dff;
  font-size: 12px;
  font-weight: 600;
  line-height: 1;
}

.coming-provider-table__th_checkbox {
  width: 26px;
}

.coming-provider-table__th_name {
  width: clamp(200px, 310px, 100%);
}

.coming-provider-table__th_image {
  width: 95px;
}

.coming-provider-table__th_unit {
  width: 50px;
}

.coming-provider-table__th_count,
.coming-provider-table__th_sum {
  width: 80px;
}

.coming-provider-table__th_note {
  width: 120px;
}

.coming-provider-table__image {
  --width: 85px;
  --height: 76px;
  border-radius: 5px;
}
</style>
