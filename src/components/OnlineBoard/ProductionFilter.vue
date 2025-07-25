<template>
  <div class="production-filter" :class="filterClass">
    <div class="production-filter__header" @click="handleClick">
      <YIcon
        name="filter"
        :width="24"
        :height="24"
        class="production-filter__icon"
      />

      <div class="production-filter__label">Фильтр по ПЗ</div>

      <YIcon
        name="chevronDown"
        :width="16"
        :height="16"
        class="production-filter__icon production-filter__arrow"
      />
    </div>

    <div v-show="state.isOpen" class="production-filter__delimitr"></div>

    <div class="production-filter__content" v-show="state.isOpen">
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
        style="margin-top: 7px"
        v-if="state.selectProductionTasks?.length"
        :items="state.selectProductionTasks"
        @unmount-remove="handleRemoveTask"
      />
      <p v-else>
        <span>*</span>Ничего не выбрано. Нажмите «Выбрать», чтобы добавить.
      </p>
    </div>
  </div>

  <ModalProductionTask
    :production-operation-type="StockOrderType.ass"
    v-if="state.productionTaskModal"
    @select="selectProductionTask"
    @unmount="() => (state.productionTaskModal = false)"
  />
</template>

<script setup lang="ts">
import {
  IOrderFilterEmit,
  IOrderFilterProps
} from '@/UI/OrderFilter/interface';
import {
  ModelProductionTask,
  OrderTypeEnum,
  StockOrderType
} from '@sep-erp-server/zod-shared';
import { computed, reactive, watch } from 'vue';
import ModalProductionTask from '@/views/Production/ProductionTask/CreateProductionTask/ModalProductionTask.vue';
import SmalProductionTable from '@/views/Production/ProductionTask/SmalProductionTable.vue';

defineOptions({
  name: 'ProductionFilter'
});

const props = withDefaults(defineProps<IOrderFilterProps>(), {
  isShowVerticalScroll: true,
  accessTypeEntity: () => [OrderTypeEnum.buyer, OrderTypeEnum.sclad]
});
const emit = defineEmits<IOrderFilterEmit>();

const filterClass = computed(() => [
  {
    'production-filter_open': state.isOpen
  }
]);

const state = reactive({
  isOpen: false,
  typeEnity: props.typeEntity || OrderTypeEnum.buyer,
  productionTaskModal: false,
  selectProductionTasks: []
});

const selectProductionTask = (productionTask?: ModelProductionTask): void => {
  state.selectProductionTasks = productionTask ? [productionTask] : [];
  state.productionTaskModal = false;
  state.isOpen = false;
  emit('unmount-select', productionTask ? [productionTask.id] : []);
};

const handleRemoveTask = (): void => {
  state.selectProductionTasks = [];
  emit('unmount-select', state.selectProductionTasks);
};

const handleClick = (): void => {
  state.isOpen = !state.isOpen;
};

watch(
  () => state.typeEnity,
  newValue => {
    emit('unmount-type', newValue);
  }
);
</script>

<style scoped>
.production-filter {
  display: flex;
  flex-direction: column;
  gap: 10px;
  align-self: flex-start;
  z-index: 9;
  width: 410px;
  padding: 10px 0;
  background-color: var(--white);
  border-radius: 10px;
  border: 1px solid var(--border-grey);
  transition: all 0.2s ease;
}

.production-filter:hover,
.production-filter_open {
  border: 1px solid var(--border-blue);
}

.production-filter__header {
  padding: 0 10px;
  width: 100%;
  display: flex;
  gap: 5px;
  align-items: center;
  color: var(--grey6);
  cursor: pointer;
  transition: all 0.2s ease;
  user-select: none;
  font-size: 14px;
}
.production-filter_open .production-filter__header {
  color: var(--blue1);
}

.production-filter__label {
  flex-grow: 1;
  height: 100%;
  display: flex;
  align-items: center;
}

.production-filter__arrow {
  color: var(--grey5);
  stroke-width: 1.5px;
}

.production-filter_open .production-filter__arrow {
  transform: rotateX(180deg);
}

.production-filter__delimitr {
  margin: 0 10px;
  height: 1px;
  background-color: var(--grey13);
}

.production-filter__settings {
  padding: 0 10px 0 10px;
}

.production-filter__settings:has(
    > .scroll-wrapper .scroll-wrapper__track_vertical
  ) {
  padding: 0 1px 0 10px;
}

.production-filter__content {
  padding-inline: 10px;
  & .buttons {
    display: flex;
    gap: 10px;
    height: 30px;
    & .small {
      padding: 6.5px 8px;
      min-height: 30px;
    }
  }

  p {
    font-size: 12px;
    color: var(--black3);
    margin: 7px 0 0;
    & > span {
      color: var(--red6);
    }
  }
}

:deep(.production-filter__arrow g) {
  width: 8px;
  height: 4px;
}
</style>
