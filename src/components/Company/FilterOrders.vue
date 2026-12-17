<template>
  <div class="filters" :data-testid="`${props.dataTestid}`">
    <p v-if="props.label" :data-testid="`${props.dataTestid}-Label`">
      {{ props.label }}
    </p>
    <Chip
      v-model="state.selected"
      data-tour-id="FilterOrders-Supplies"
      name="company-items"
      type="radio"
      :class="[`filters__btn`]"
      :data-testid="`${props.dataTestid}-ProviderFilter`"
      :disabled="!props.type.includes(EnumCompanyType.provider)"
      :value="EnumCompanyType.provider"
    >
      Поставки компании
    </Chip>
    <Chip
      v-model="state.selected"
      data-tour-id="FilterOrders-Purchases"
      name="company-items"
      type="radio"
      :class="[`filters__btn`]"
      :data-testid="`${props.dataTestid}-BuyerFilter`"
      :disabled="!props.type.includes(EnumCompanyType.buyer)"
      :value="EnumCompanyType.buyer"
    >
      Покупки у компании
    </Chip>
  </div>
</template>

<script setup lang="ts">
import { reactive } from 'vue';
import { IFilterOrders } from '@/UI/interfaces/interfaces';
import { EnumCompanyType } from '@pksep/zod-shared';
import Chip from '@/UI/Chips/Chip.vue';

const props = withDefaults(defineProps<IFilterOrders>(), {
  type: () => [EnumCompanyType.provider, EnumCompanyType.buyer]
});

const state = reactive({
  selected: props.type[0]
});
</script>

<style scoped>
div.filters {
  display: flex;
  flex-direction: row;
  column-gap: 10px;
  flex-wrap: wrap;
  align-items: center;

  p {
    margin: 0;
  }

  & > p {
    margin-right: 15px;
    font-weight: 400;
    font-size: 16px;
    line-height: 19.36px;
  }
}

button.filters__btn {
  cursor: pointer;
  background-color: var(--surface-overlay);
  color: var(--color-text, var(--text-primary));
  border: 1px solid;
  border-color: var(--base-border, #dedede);
  border-radius: 15px;
  outline: 0;
  height: inherit;
  font-size: 14px;
  padding: 8px 10px;
  &:disabled {
    background-color: var(--disabled-background, var(--button-neutral-color));
    color: var(--disabled-color, var(--text-light-color));
    cursor: default;
  }
  &:not(:disabled) {
    &:hover {
      border-color: var(--active, var(--text-brand));
    }
    &.active {
      color: var(--active, var(--text-brand));
      border-color: var(--active, var(--text-brand));
    }
  }
}
</style>
