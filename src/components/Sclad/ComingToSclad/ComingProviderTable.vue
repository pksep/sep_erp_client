<template>
  <YTable class="coming-provier-table" @unmount-scroll="unmountScroll">
    <template #head>
      <YHeadTableRow class="coming-provier-table__head-row">
        <YTableTh
          class="coming-provier-table__th coming-provier-table__th_checkbox"
        >
          <div class="coming-provier-table__wrapper">
            <YCheckbox
              v-model="state.isAllSelected"
              class="coming-provier-table__checkbox"
              size="small"
              :disabled="isCanChangeTotalSelect"
              @change="handleChangeAllSelected"
            />
          </div>
        </YTableTh>

        <YTableTh
          class="coming-provier-table__th coming-provier-table__th_name"
        >
          Наименование
        </YTableTh>

        <YTableTh
          class="coming-provier-table__th coming-provier-table__th_image"
        >
          Изображение
        </YTableTh>

        <YTableTh
          class="coming-provier-table__th coming-provier-table__th_unit"
        >
          ЕИ
        </YTableTh>

        <YTableTh
          class="coming-provier-table__th coming-provier-table__th_count"
        >
          Кол-во
        </YTableTh>

        <YTableTh class="coming-provier-table__th coming-provier-table__th_sum">
          Сумма, руб
        </YTableTh>

        <YTableTh
          class="coming-provier-table__th coming-provier-table__th_note"
        >
          Примечание
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #search>
      <YSearch
        show-history
        class="coming-provier-table__search"
        placeholder="Поиск по наименованию"
        @enter="unmountSearch"
        @choosed="unmountSearch"
      />
    </template>

    <template #body>
      <YTableRow
        v-for="item in state.items"
        :key="item.id"
        class="coming-provier-table__row"
        @click="handleSelectItem(item, !item.isSelected)"
      >
        <YTableTd class="coming-provier-table__td">
          <div class="coming-provier-table__wrapper">
            <YTooltip
              class="coming-provider-table__tooltip"
              hint="Сначала выберите поставщика"
              :is-can-show="!isProviderSelected"
              position="top-left"
            >
              <YCheckbox
                class="coming-provier-table__checkbox"
                v-model="item.isSelected"
                size="small"
                :disabled="!isProviderSelected"
                @change="isSelected => handleSelectItem(item, isSelected)"
                @click.stop
              />
            </YTooltip>
          </div>
        </YTableTd>

        <YTableTd
          class="coming-provier-table__td coming-provier-table__td_link"
          @click.stop="handleOpenModal"
        >
          {{ item.name }}
        </YTableTd>

        <!-- Изображение -->
        <YTableTd
          class="coming-provier-table__td coming-provier-table__td_center"
        >
          <img
            v-if="item?.ava_path"
            :src="PATH_TO_FILE_CDN + item?.ava_path"
            alt=""
            class="coming-provier-table__image"
            data-testid="TableComplect-TableComplect-RowImage"
          />
          <img
            v-else
            src="@/assets/img/not_fount_img.jpg"
            class="coming-provier-table__image"
            alt=""
            data-testid="TableComplect-TableComplect-RowDefaultImage"
          />
        </YTableTd>

        <YTableTd
          class="coming-provier-table__td coming-provier-table__td_center"
        >
          {{ item.unitType }}
        </YTableTd>

        <YTableTd
          class="coming-provier-table__td coming-provier-table__td_center"
        >
          {{ item.countParish }}
        </YTableTd>

        <YTableTd
          class="coming-provier-table__td coming-provier-table__td_center"
        >
          {{ item.sum }}
        </YTableTd>

        <YTableTd class="coming-provier-table__td">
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
import { showMessage } from '@/utils';
import { PATH_TO_FILE_CDN } from '@/utils/path';
import { computed, onMounted, onUnmounted, reactive, watch } from 'vue';

defineOptions({
  name: 'ComingProviderTable'
});

const { getProviderItemsComing } = useComingProviderTable();

const props = withDefaults(defineProps<IComingProviderTableProps>(), {
  provider: null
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
th.coming-provier-table__th {
  line-height: 100%;
  height: 66px;
}

.coming-provier-table__th,
.coming-provier-table__td {
  hyphens: auto;
  overflow-wrap: anywhere;
}

.coming-provier-table__td {
  --td-vertical-padding: 2px;
}

.coming-provier-table__wrapper {
  display: flex;
  justify-content: center;
}

.coming-provier-table__td_center {
  text-align: center;
}

.coming-provier-table__td_link {
  color: var(--blue1);
  text-decoration: underline;
  text-decoration-skip-ink: none;
  text-underline-offset: 3px;
}

.coming-provier-table__th_checkbox {
  width: 50px;
}

.coming-provier-table__th_name {
  width: 374px;
}

.coming-provier-table__th_image {
  width: 140px;
}

.coming-provier-table__th_count,
.coming-provier-table__th_sum,
.coming-provier-table__th_unit {
  width: 100px;
}

.coming-provier-table__th_note {
  width: 299px;
}

.coming-provier-table__image {
  width: 85px;
  height: 76px;
  border-radius: 5px;
}
</style>
