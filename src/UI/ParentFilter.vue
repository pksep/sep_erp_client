<template>
  <div
    ref="filterRef"
    class="parent-filter"
    :class="{
      'parent-filter_active': state.isParentFilterOpened
    }"
  >
    <div class="parent-filter__header" @click="handleClickHeader">
      <div class="parent-filter__buttons">
        <YButton
          size="little"
          type="primary"
          :data-testid="`${props.dataTestid}-Button-Choose`"
          @click.stop="handleBaseProduct"
        >
          {{ $tt('parentFilter.buttons.chooseObject') }}
        </YButton>

        <YButton
          size="little"
          type="outline"
          :data-testid="`${props.dataTestid}-Button-Clear`"
          :disabled="state.items?.length === 0"
          @click.stop="removeAllItems"
        >
          {{ $tt('parentFilter.buttons.clear') }}
        </YButton>
      </div>

      <div class="parent-filter__icon">
        <YIcon
          class="parent-filter__close-icon"
          height="16"
          name="chevron-down"
          width="16"
          :data-testid="`${props.dataTestid}-ArrowDown`"
        />
      </div>

      <Teleport to="body">
        <ModalBaseProduct
          :data-testid="`${props.dataTestid}Modal`"
          :is-show-detal="props.isShowDetal"
          :list="state.items"
          :open="state.openBaseProduct"
          :select-is-many="props.multiple"
          @close="state.openBaseProduct = false"
          @unmount="unmountBaseProduct"
        />
      </Teleport>
    </div>

    <div
      ref="optionsRef"
      class="parent-filter__options"
      :style="{ left: `${optionsLeft}px` }"
    >
      <ParentFilterTable
        v-if="state.items?.length"
        :items="state.items"
        :multiple="props.multiple"
        @unmount-remove="deleteItem"
      />
      <span
        v-else
        class="parent-filter__description"
        :data-testid="`${props.dataTestid}-Empty`"
      >
        <span class="color_red">*</span>{{ $tt('parentFilter.description') }}
      </span>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  defineAsyncComponent,
  onMounted,
  onUnmounted,
  reactive,
  ref,
  watch
} from 'vue';
import type {
  IParentFilterType,
  IParentFilterEmits,
  EntriesEntityType,
  IParentItems
} from './interfaces/parent-filter';

import ParentFilterTable from './ParentFilterTable.vue';

import { useProductStore } from '@/stores/product';
import { useCbedStore } from '@/stores/cbed';
import { useDetalStore } from '@/stores/detal';
import { EntityTypes } from '@pksep/zod-shared';
import { isClientError } from '@pksep/reqi';
import { showMessage } from '@/utils';

const ModalBaseProduct = defineAsyncComponent(
  () => import('@/components/BaseProduct/ModalBaseProductNew.vue')
);

const productStore = useProductStore();
const cbedStore = useCbedStore();
const detalStore = useDetalStore();

const props = withDefaults(defineProps<IParentFilterType>(), {
  dataTestid: 'ParentFilter',
  isShowDetal: true,
  multiple: false,
  initialIds: () => []
});

const emits = defineEmits<IParentFilterEmits>();

const state = reactive({
  openBaseProduct: false,
  isParentFilterOpened: false,
  items: []
});

const filterRef = ref<HTMLElement | null>(null);
const optionsRef = ref<HTMLElement | null>(null);
const optionsLeft = ref(0);

/** Удерживает список внутри видимой ширины страницы при прокрутке и изменении окна. */
const updateOptionsPosition = (): void => {
  const filter = filterRef.value;
  const options = optionsRef.value;

  // До монтирования измерять положение и ширину списка невозможно.
  if (!filter || !options) return;

  const viewportGap = 8;
  const filterLeft = filter.getBoundingClientRect().left;
  const optionsWidth = options.getBoundingClientRect().width;
  const viewportWidth = document.documentElement.clientWidth;

  // По умолчанию список начинается слева от фильтра; у края сдвигаем его влево.
  const leftLimit = viewportGap - filterLeft;
  const rightLimit = viewportWidth - viewportGap - optionsWidth - filterLeft;

  optionsLeft.value = Math.max(leftLimit, Math.min(0, rightLimit));
};

/** Подписывает фильтр на изменения положения внутри страницы. */
const startPositionTracking = (): void => {
  // Скрытый список тоже участвует в расчёте ширины страницы.
  updateOptionsPosition();
  window.addEventListener('resize', updateOptionsPosition);
  document.addEventListener('scroll', updateOptionsPosition, true);
};

/** Снимает подписки при удалении фильтра со страницы. */
const stopPositionTracking = (): void => {
  // Убираем глобальные слушатели вместе с фильтром.
  window.removeEventListener('resize', updateOptionsPosition);
  document.removeEventListener('scroll', updateOptionsPosition, true);
};

onMounted(startPositionTracking);
onUnmounted(stopPositionTracking);

const fetchInitialItems = async () => {
  if (!props.initialIds || props.initialIds.length === 0) {
    if (state.items.length) state.items = [];
    return;
  }

  try {
    const fetchedItems = await Promise.all(
      props.initialIds.map(async item => {
        let fetchedEntity = null;
        if (item.type === EntityTypes.product) {
          fetchedEntity = await productStore.getAllProductByIdLight(item.id);
        } else if (item.type === EntityTypes.cbed) {
          fetchedEntity = await cbedStore.getOneCbEdById({
            id: item.id,
            isExtension: false
          });
        } else if (item.type === EntityTypes.detal) {
          fetchedEntity = await detalStore.getOneDetal({
            id: item.id,
            modelsInclude: []
          });
        }

        if (fetchedEntity) {
          return {
            ...fetchedEntity,
            type: item.type
          } as EntriesEntityType;
        }
        return null;
      })
    );

    state.items = fetchedItems.filter(
      item => item !== null
    ) as EntriesEntityType[];
  } catch (error) {
    if (isClientError(error)) {
      showMessage('', error.message, 'e');
      return;
    }

    throw error;
  }
};

watch(
  () => props.initialIds,
  () => fetchInitialItems(),
  { deep: true, immediate: true }
);

const handleClickHeader = (): void => {
  // Перед открытием учитываем текущее положение фильтра после перестроения страницы.
  updateOptionsPosition();

  state.isParentFilterOpened = !state.isParentFilterOpened;

  console.log(state.isParentFilterOpened);
};

const handleBaseProduct = (): void => {
  state.openBaseProduct = true;
};

const removeAllItems = (): void => {
  state.items = [];
  if (!props.multiple) {
    emits('unmount-select', null);
  } else {
    emits('unmount-select', state.items);
  }
};

const unmountBaseProduct = (
  items: EntriesEntityType[] | IParentItems[]
): void => {
  state.items = items;
  if (!props.multiple) {
    emits('unmount-select', items[0] as IParentItems);
  } else {
    emits('unmount-select', items as IParentItems[]);
  }
};

const deleteItem = (items: EntriesEntityType[] | IParentItems[]): void => {
  state.items = items;
  if (!props.multiple) {
    emits('unmount-select', items[0] as IParentItems);
  } else {
    emits('unmount-select', items as IParentItems[]);
  }
};
</script>

<style scoped>
.parent-filter {
  position: relative;
  align-self: flex-start;
  justify-self: flex-start;
}
.parent-filter__header,
.parent-filter__buttons {
  display: flex;

  gap: 5px;
  justify-content: space-between;
  align-items: center;
}

.parent-filter__header {
  padding: 7px 10px;
  background-color: var(--surface-overlay);

  border: 1px solid var(--border-table);
  border-radius: 10px;

  cursor: pointer;
  transition: all 0.3s ease;
}

.parent-filter__header:hover,
.parent-filter_active .parent-filter__header {
  border: 1px solid var(--border-hover);
}

.parent-filter__icon {
  --w: 24px;
  width: var(--w);
  height: var(--w);

  display: flex;
  justify-content: center;
  align-items: center;
}

.parent-filter__close-icon {
  transition: all 0.3s ease;
}

.parent-filter__options {
  position: absolute;

  top: calc(100% + 5px);

  z-index: 10;

  box-sizing: border-box;
  width: 412px;
  max-width: calc(100vw - 40px);

  padding: 7px 5px;
  overflow-x: auto;

  opacity: 0;
  visibility: hidden;

  background-color: var(--surface-overlay);
  border: 1px solid var(--border-hover);
  border-radius: 10px;

  transition:
    opacity 0.3s ease,
    visibility 0.3s ease;
}

.parent-filter_active .parent-filter__options {
  opacity: 1;
  visibility: visible;
}

.parent-filter_active .parent-filter__close-icon {
  transform: rotatex(180deg);
}

.parent-filter__description {
  font-size: 12px;
}
</style>
