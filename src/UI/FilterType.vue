<template>
  <div class="filter_type_component">
    <p v-if="props.label">{{ props.label }}</p>
    <YFilterTag
      :options="state.options"
      :title="props.title"
      @change="handleChange"
    />
  </div>
</template>

<script setup lang="ts">
import { IFilterTypeProps } from '@/UI/interfaces/interfaces';
import { onMounted, reactive } from 'vue';
import { EnumCompanyType } from '@sep-erp-server/zod-shared/dist/company/enums/enums';

const props = withDefaults(defineProps<IFilterTypeProps>(), {
  options: () => [],
  title: 'Тип:',
  is: ''
});

const state = reactive({
  options: []
});

const emits = defineEmits<{
  (e: 'change', value: string[]): void;
}>();

const handleChange = (newValue: string[]) => {
  emits('change', newValue);
};

onMounted(() => {
  if (props.is === 'companyType') {
    state.options = [
      {
        value: EnumCompanyType.buyer,
        label: 'Покупатель',
        type: 'green'
      },
      {
        value: EnumCompanyType.provider,
        label: 'Поставщик',
        type: 'blue'
      },
      {
        value: EnumCompanyType.dealer,
        label: 'Дилер',
        type: 'violet'
      }
    ];
  }
});
</script>

<style scoped>
.filter_type_component {
  display: flex;
  gap: 10px;
  align-items: center;

  & > p {
    font-weight: 400;
    font-size: 16px;
    line-height: 19.36px;
    margin: 0;
  }
}
</style>
