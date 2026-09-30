<template>
  <!-- <div
    class="production-filter"
    data-tour-id="ProductionFilter"
    :class="filterClass"
  >
    <div class="production-filter__header" @click="handleClick">
      <div class="production-filter__label">Фильтр по ПЗ</div>

      <YIcon
        class="production-filter__icon production-filter__arrow"
        name="chevronDown"
        :height="16"
        :width="16"
      />
    </div>

    <div v-show="state.isOpen" class="production-filter__delimitr"></div>

    <div v-show="state.isOpen" class="production-filter__content">
      <div class="buttons">
        <YButton size="small" @click="state.productionTaskModal = true"
          >Выбрать</YButton
        >
        <YButton
          size="small"
          type="outline"
          :disabled="!state.selectProductionTasks?.length"
          @click="selectProductionTask()"
          >Сбросить</YButton
        >
      </div>
      <SmalProductionTable
        v-if="state.selectProductionTasks?.length"
        style="margin-top: 7px"
        :items="state.selectProductionTasks"
        @unmount-remove="handleRemoveTask"
      />
      <p v-else>
        <span>*</span>Ничего не выбрано. Нажмите «Выбрать», чтобы добавить.
      </p>
    </div>
  </div> -->

  <div class="production-filter" :class="filterClass">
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

    <div class="production-filter__options">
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
  reactive,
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

const handleClick = (): void => {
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

onMounted(async () => {
  await initSelectedProductionTask();
});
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

  width: 410px;

  top: calc(100% + 5px);
  left: 0;
  z-index: 10;

  display: flex;
  flex-direction: column;
  gap: 5px;

  background-color: var(--surface-overlay);

  border: 1px solid var(--border-hover);
  border-radius: 10px;
  padding: 7px 10px;

  opacity: 0;
  visibility: hidden;

  transition: all 0.3s ease;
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
