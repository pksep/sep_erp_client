<template>
  <div ref="filterRef" class="production-filter" :class="filterClass">
    <div class="production-filter__header" @click="handleClick">
      <div class="production-filter__label">Фильтр по ПЗ</div>

      <div class="production-filter__icon-wrapper">
        <YIcon
          class="production-filter__icon"
          name="chevronDown"
          :height="16"
          :width="16"
        />
      </div>

      <Teleport to="body">
        <ModalProductionTask
          :open="state.productionTaskModal"
          @select="selectProductionTask"
          @unmount-close="state.productionTaskModal = false"
        />
      </Teleport>
    </div>

    <div
      ref="optionsRef"
      class="production-filter__options"
      :style="{ left: `${optionsLeft}px` }"
    >
      <div class="production-filter__buttons">
        <YButton size="little" @click="state.productionTaskModal = true">
          Выбрать
        </YButton>

        <YButton
          size="little"
          type="outline"
          :disabled="!state.selectProductionTasks?.length"
          @click="selectProductionTask()"
        >
          Сбросить
        </YButton>
      </div>

      <div class="production-filter__info">
        <SmalProductionTable
          v-if="state.selectProductionTasks?.length"
          style="margin-top: 7px"
          :items="state.selectProductionTasks"
          @unmount-remove="handleRemoveTask"
        />
        <div v-else class="production-filter__text">
          <span class="color_red">*</span>Ничего не выбрано. Нажмите «Выбрать»,
          чтобы добавить.
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  IOrderFilterEmit,
  IOrderFilterProps
} from '@/UI/OrderFilter/interface';
import { ModelProductionTask, OrderTypeEnum } from '@pksep/zod-shared';
import {
  computed,
  defineAsyncComponent,
  onMounted,
  onUnmounted,
  reactive,
  ref,
  watch
} from 'vue';
import SmalProductionTable from '@/views/Production/ProductionTask/SmalProductionTable.vue';
import useProductionTask from '@/api/production-task';

const ModalProductionTask = defineAsyncComponent(
  () =>
    import(
      '@/views/Production/ProductionTask/CreateProductionTask/ModalProductionTask.vue'
    )
);

defineOptions({
  name: 'ProductionFilter'
});

const props = withDefaults(defineProps<IOrderFilterProps>(), {
  isShowVerticalScroll: true,
  accessTypeEntity: () => [OrderTypeEnum.buyer, OrderTypeEnum.sclad]
});
const emit = defineEmits<IOrderFilterEmit>();
const { fetchProductionTaskById } = useProductionTask();

const filterClass = computed(() => [
  {
    'production-filter_open': state.isOpen
  }
]);

const state = reactive({
  isOpen: false,
  typeEnity: props.typeEntity || OrderTypeEnum.buyer,
  productionTaskModal: false,
  selectProductionTasks: [] as ModelProductionTask[]
});

const filterRef = ref<HTMLElement | null>(null);
const optionsRef = ref<HTMLElement | null>(null);
const optionsLeft = ref(0);

/** Удерживает панель ПЗ в пределах видимой ширины страницы. */
const updateOptionsPosition = (): void => {
  const filter = filterRef.value;
  const options = optionsRef.value;

  // До монтирования измерять фильтр и панель невозможно.
  if (!filter || !options) return;

  const viewportGap = 8;
  const filterLeft = filter.getBoundingClientRect().left;
  const optionsWidth = options.getBoundingClientRect().width;
  const viewportWidth = document.documentElement.clientWidth;

  // Оставляем обычное выравнивание слева, пока панель помещается справа.
  const leftLimit = viewportGap - filterLeft;
  const rightLimit = viewportWidth - viewportGap - optionsWidth - filterLeft;

  optionsLeft.value = Math.max(leftLimit, Math.min(0, rightLimit));
};

/** Следит за положением фильтра при прокрутке и изменении размера окна. */
const startPositionTracking = (): void => {
  // Скрытая панель тоже имеет ширину и может расширять страницу.
  updateOptionsPosition();
  window.addEventListener('resize', updateOptionsPosition);
  document.addEventListener('scroll', updateOptionsPosition, true);
};

/** Освобождает слушатели после удаления фильтра. */
const stopPositionTracking = (): void => {
  // Удаляем те же слушатели, которые были добавлены при монтировании.
  window.removeEventListener('resize', updateOptionsPosition);
  document.removeEventListener('scroll', updateOptionsPosition, true);
};

const selectProductionTask = (productionTask?: ModelProductionTask): void => {
  state.selectProductionTasks = productionTask ? [productionTask] : [];
  state.productionTaskModal = false;
  state.isOpen = false;
  emit('unmount-select', productionTask ? [productionTask.id] : []);
};

const handleRemoveTask = (): void => {
  state.selectProductionTasks = [];
  emit('unmount-select', []);
};

/** Открывает или закрывает панель ПЗ с учётом текущего края страницы. */
const handleClick = (): void => {
  // Перед открытием учитываем возможное изменение положения фильтра.
  updateOptionsPosition();

  state.isOpen = !state.isOpen;
};

/**
 * Восстанавливает выбранный ПЗ по id из query,
 * чтобы фильтр корректно отображал стартовое состояние после reload.
 */
const initSelectedProductionTask = async (): Promise<void> => {
  if (!props.selectedIds?.length) return;

  const productionTaskId = props.selectedIds[0];
  const selectedProductionTask =
    await fetchProductionTaskById(productionTaskId);

  if (!selectedProductionTask) return;
  state.selectProductionTasks = [selectedProductionTask];
};

watch(
  () => state.typeEnity,
  newValue => {
    emit('unmount-type', newValue);
  }
);

/** Восстанавливает выбранное задание после монтирования фильтра. */
const initializeSelectedProductionTask = async (): Promise<void> => {
  // Оставляем прежнее восстановление по идентификатору из свойств.
  await initSelectedProductionTask();
};

onMounted(startPositionTracking);
onMounted(initializeSelectedProductionTask);
onUnmounted(stopPositionTracking);
</script>

<style scoped>
.production-filter {
  position: relative;
}
.production-filter__header,
.production-filter__buttons {
  display: flex;
  align-items: center;
}

.production-filter__icon-wrapper {
  --w: 24px;

  width: var(--w);
  height: var(--w);

  display: flex;
  align-items: center;
  justify-content: center;
}

.production-filter__header {
  background-color: var(--surface-overlay);
  border: 1px solid var(--border-table);
  border-radius: 10px;
  padding: 10px;
  transition: all 0.3s ease;
  cursor: pointer;
  gap: 5px;

  font-size: 14px;
}

.production-filter__header:hover,
.production-filter_open .production-filter__header {
  border: 1px solid var(--border-hover);
}

.production-filter__label {
}

.production-filter__icon {
  transition: all 0.3s ease;
}

.production-filter__options {
  position: absolute;

  box-sizing: border-box;
  width: 432px;
  max-width: calc(100vw - 40px);

  top: calc(100% + 5px);
  z-index: 10;

  display: flex;
  flex-direction: column;
  gap: 5px;

  background-color: var(--surface-overlay);

  border: 1px solid var(--border-hover);
  border-radius: 10px;
  padding: 7px 10px;
  overflow-x: auto;

  opacity: 0;
  visibility: hidden;

  transition:
    opacity 0.3s ease,
    visibility 0.3s ease;
}

.production-filter__buttons {
  gap: 10px;
}

.production-filter__info {
}

.production-filter__text {
  font-size: 12px;
}

.production-filter_open .production-filter__icon {
  transform: rotatex(180deg);
}

.production-filter_open .production-filter__options {
  opacity: 1;
  visibility: visible;
}
</style>
