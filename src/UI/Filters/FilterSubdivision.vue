<template>
  <YBaseFilter
    v-model="model"
    class="filter-subdivision"
    default-option="Все"
    title="Подразделение:"
    is-posible-to-clear
    is-search
    is-show-mini-options
    is-use-anchor
    :data-testid="dataTestid"
    :disabled
    :options
    @change="handleChange"
  />
</template>

<script setup lang="ts">
import { IOption } from '@/components/interface';
import { IFilterSubdivisionProps } from '@/UI/Filters/interface';
import { EnumSubdivision } from '@pksep/zod-shared';
import { computed } from 'vue';

withDefaults(defineProps<IFilterSubdivisionProps>(), {
  dataTestid: 'FilterSubdivision'
});

const emit = defineEmits<{
  (e: 'change', value: EnumSubdivision | EnumSubdivision[] | ''): void;
}>();

defineOptions({
  name: 'FilterSubdivision'
});

const model = defineModel<EnumSubdivision | EnumSubdivision[]>();

const options = computed<IOption<EnumSubdivision>[]>(() => [
  {
    key: EnumSubdivision.Assemble,
    value: 'Сборка'
  },

  {
    key: EnumSubdivision.Metaloworking,
    value: 'Металлообработка'
  },

  {
    key: EnumSubdivision.Sclad,
    value: 'Склад'
  }
]);

const handleChange = (
  value: EnumSubdivision | EnumSubdivision[] | null
): void => {
  emit('change', value);
};
</script>

<style scoped></style>
