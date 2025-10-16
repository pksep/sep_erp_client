<template>
  <div
    class="order-filter"
    :class="filterClass"
    :data-testid="`${props.dataTestid}-OrderFilter`"
  >
    <div
      class="order-filter__header"
      @click="handleClick"
      :data-testid="`${props.dataTestid}-Header`"
    >
      <YIcon
        name="filter"
        :width="24"
        :height="24"
        class="order-filter__icon"
      />

      <div
        class="order-filter__label"
        :data-testid="`${props.dataTestid}-Label`"
      >
        {{ $t('orderFilter.title') }}
      </div>

      <YIcon
        name="chevronDown"
        :width="16"
        :height="16"
        class="order-filter__icon order-filter__arrow"
      />
    </div>

    <div
      v-show="state.isOpen"
      class="order-filter__delimitr"
      :data-testid="`${props.dataTestid}-Delimiter`"
    ></div>

    <OrderFilterSettings
      v-show="state.isOpen"
      :selected-ids
      :is-show-vertical-scroll
      :access-type-entity
      :is-single
      :subtype-entity
      data-testid="OrderFilterSettings"
      v-model="state.typeEnity"
      class="order-filter__settings"
      @unmount-select="unmountSelect"
    />
  </div>
</template>

<script setup lang="ts">
import {
  IOrderFilterEmit,
  IOrderFilterProps
} from '@/UI/OrderFilter/interface';
import OrderFilterSettings from '@/UI/OrderFilter/OrderFilterSettings.vue';
import { OrderTypeEnum } from '@sep-erp-server/zod-shared';
import { computed, reactive, watch } from 'vue';

defineOptions({
  name: 'OrderFilter'
});

const props = withDefaults(defineProps<IOrderFilterProps>(), {
  isShowVerticalScroll: true,
  accessTypeEntity: () => [OrderTypeEnum.buyer, OrderTypeEnum.sclad]
});
const emit = defineEmits<IOrderFilterEmit>();

const filterClass = computed(() => [
  {
    'order-filter_open': state.isOpen
  }
]);

const state = reactive<{
  isOpen: boolean;
  typeEnity: OrderTypeEnum;
}>({
  isOpen: false,
  typeEnity: props.typeEntity || OrderTypeEnum.buyer
});

const unmountSelect = (ids: number[]): void => {
  emit('unmount-select', ids);
};

const handleClick = (): void => {
  state.isOpen = !state.isOpen;
  emit('unmount-open', state.isOpen);
};

watch(
  () => state.typeEnity,
  newValue => {
    emit('unmount-type', newValue);
  }
);
</script>

<style scoped>
.order-filter {
  display: flex;
  flex-direction: column;
  gap: 10px;
  align-self: flex-start;

  padding: 10px 0;

  background-color: var(--white);

  border-radius: 10px;
  border: 1px solid var(--border-grey);

  transition: all 0.2s ease;
}

.order-filter:hover,
.order-filter_open {
  border: 1px solid var(--border-blue);
}

.order-filter__header {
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
.order-filter_open .order-filter__header {
  color: var(--blue1);
}

.order-filter__label {
  flex-grow: 1;
  height: 100%;
  display: flex;
  align-items: center;
}

.order-filter__arrow {
  color: var(--grey5);
  stroke-width: 1.5px;
}

.order-filter_open .order-filter__arrow {
  transform: rotateX(180deg);
}

.order-filter__delimitr {
  margin: 0 10px;
  height: 1px;
  background-color: var(--grey13);
}

.order-filter__settings {
  padding: 0 10px 0 10px;
}

.order-filter__settings:has(> .scroll-wrapper .scroll-wrapper__track_vertical) {
  padding: 0 1px 0 10px;
}

:deep(.order-filter__arrow g) {
  width: 8px;
  height: 4px;
}
</style>
