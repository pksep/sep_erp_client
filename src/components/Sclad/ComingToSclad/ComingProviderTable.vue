<template>
  <YTable
    class="coming-provider-table"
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
              :disabled="isCanChangeTotalSelect"
              @change="handleChangeAllSelected"
            />
          </div>
        </YTableTh>

        <YTableTh
          class="coming-provider-table__th coming-provider-table__th_name"
          :data-testid="`${dataTestid}-HeadRow-ThName`"
        >
          Наименование
        </YTableTh>

        <YTableTh
          class="coming-provider-table__th coming-provider-table__th_image"
          :data-testid="`${dataTestid}-HeadRow-ThImage`"
        >
          Изображение
        </YTableTh>

        <YTableTh
          class="coming-provider-table__th coming-provider-table__th_unit"
          :data-testid="`${dataTestid}-HeadRow-ThUnit`"
        >
          ЕИ
        </YTableTh>

        <YTableTh
          class="coming-provider-table__th coming-provider-table__th_count"
          :data-testid="`${dataTestid}-HeadRow-ThCount`"
        >
          Кол-во
        </YTableTh>

        <YTableTh
          class="coming-provider-table__th coming-provider-table__th_sum"
          :data-testid="`${dataTestid}-HeadRow-ThSum`"
        >
          Сумма, руб
        </YTableTh>

        <YTableTh
          class="coming-provider-table__th coming-provider-table__th_note"
          :data-testid="`${dataTestid}-HeadRow-ThNote`"
        >
          Примечание
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #search>
      <YSearch
        class="coming-provider-table__search"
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
                :disabled="!isProviderSelected"
                @change="isSelected => handleSelectItem(item, isSelected)"
                @click.stop
              />
            </YTooltip>
          </div>
        </YTableTd>

        <YTableTd
          class="coming-provider-table__td coming-provider-table__td_link"
          :data-testid="`${dataTestid}-Row${item.id}-TdName`"
          @click.stop="handleOpenModal"
        >
          {{ item.name }}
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
          class="coming-provider-table__td coming-provider-table__td_center"
          :data-testid="`${dataTestid}-Row${item.id}-TdUnit`"
        >
          {{ item.unitType }}
        </YTableTd>

        <YTableTd
          class="coming-provider-table__td coming-provider-table__td_center"
          :data-testid="`${dataTestid}-Row${item.id}-TdCount`"
        >
          {{ item.countParish }}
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
</template>

<script setup lang="ts">
import useComingProviderTable from '@/components/Sclad/ComingToSclad/extensions/use-coming-provider-table';
import {
  IComingProviderItemWithSelect,
  IComingProviderTableEmit,
  IComingProviderTableProps
} from '@/components/Sclad/ComingToSclad/interfaces/interfaces';
import TableImage from '@/UI/TableImage.vue';
import { showMessage } from '@/utils';
import { computed, onMounted, onUnmounted, reactive, watch } from 'vue';

defineOptions({
  name: 'ComingProviderTable'
});

const { getProviderItemsComing } = useComingProviderTable();

const props = withDefaults(defineProps<IComingProviderTableProps>(), {
  provider: null,
  dataTestid: 'ComingProviderTable'
});
const emit = defineEmits<IComingProviderTableEmit>();

// выбран ли постащик
const isProviderSelected = computed(() => props.provider !== null);
// можно ли менять глобальный чекбокс
const isCanChangeTotalSelect = computed(
  () => !isProviderSelected.value && state.items.length > 0
);
// выбранные элементы
const selectedItems = computed(() =>
  state.items.filter(item => item.isSelected)
);

const state = reactive<{
  items: IComingProviderItemWithSelect[];
  isAllSelected: boolean;
}>({
  items: [],
  isAllSelected: false
});

const unmountScroll = (event: Event): void => emit('unmount-scroll', event);

const unmountSearch = (value: string): void => emit('unmount-search', value);

watch([() => props.items, () => props.hideIds], () => {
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
  if (!isProviderSelected.value) return;

  item.isSelected = isSelected;

  setAllSelected();
  emit('unmount-select', selectedItems.value);
};

const handleChangeAllSelected = (isSelected: boolean): void => {
  state.isAllSelected = isSelected;

  state.items = state.items.map(item => ({
    ...item,
    isSelected: isSelected
  }));

  emit('unmount-select', selectedItems.value);
};

/**
 * Обрабатывает открытие модального окна
 */
const handleOpenModal = (): void => {
  showMessage('', 'Открываем модалку', 'i');
};

/**
 * устанавливает глобальный чекбокс
 */
const setAllSelected = (): void => {
  if (state.items.length === 0) {
    state.isAllSelected = false;
    return;
  }

  state.isAllSelected = state.items.every(item => item.isSelected);
};

/**
 * Инициализирует данные
 */
const init = (): void => {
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

onMounted(() => {
  init();
});

onUnmounted(() => {
  state.items = [];
});
</script>

<style scoped>
th.coming-provider-table__th {
  line-height: 100%;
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

.coming-provider-table__td_center {
  text-align: center;
}

.coming-provider-table__td_link {
  color: var(--primary-color);
  text-decoration: underline;
  text-decoration-skip-ink: none;
  text-underline-offset: 3px;
}

.coming-provider-table__th_checkbox {
  width: 50px;
}

.coming-provider-table__th_name {
  width: 374px;
}

.coming-provider-table__th_image {
  width: 140px;
}

.coming-provider-table__th_count,
.coming-provider-table__th_sum,
.coming-provider-table__th_unit {
  width: 100px;
}

.coming-provider-table__th_note {
  width: 299px;
}

.coming-provider-table__image {
  --width: 85px;
  --height: 76px;
  border-radius: 5px;
}
</style>
