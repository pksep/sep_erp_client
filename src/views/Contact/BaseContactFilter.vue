<template>
  <div class="filter" data-testid="BaseContact-Filter">
    <div class="filter__row">
      <FilterType
        is="companyType"
        data-tour-id="BaseContact-Filter-Type"
        placeholder="Тип:"
        :selected-values="props.initialTypes"
        @change="onTypesChange"
      />

      <div class="filter__company">
        <FilterByCompany
          data-testid="FilterByCompany"
          data-tour-id="BaseContact-Filter-Company"
          :initial-company-ids="props.initialCompanyIds"
          @unmount="onCompanyChange"
        />
      </div>
    </div>

    <div class="filter__row">
      <FilterByFeatures
        class="filter__features"
        data-tour-id="BaseContact-Filter-Features"
        disable-sort-by-own
        :initial-filter-params="props.initialFeatureParams"
        @unmount="onParamsChange"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import FilterType from '@/UI/FilterType.vue';
import FilterByCompany from '@/components/Company/FilterByCompany.vue';
import FilterByFeatures from '@/components/Company/FilterByFeatures.vue';
import { ModelCompany } from '@pksep/zod-shared';

const props = withDefaults(
  defineProps<{
    initialTypes?: string[];
    initialFeatureParams?: {
      isSortedByAttention?: boolean;
      isSortedByDate?: boolean;
      isSortedByOwn?: boolean;
    };
    initialCompanyIds?: number[];
  }>(),
  {
    initialTypes: () => [],
    initialFeatureParams: () => ({}),
    initialCompanyIds: () => []
  }
);

const emit = defineEmits<{
  (e: 'update-types', value: string[]): void;
  (e: 'update-params', value: any): void;
  (e: 'update-company', value: ModelCompany[]): void;
  (e: 'update-parent', value: any[]): void;
}>();

/**
 * Передает выбранные типы компаний родителю.
 * @param types Список выбранных типов.
 */
const onTypesChange = (types: string[]): void => {
  // Родитель применяет фильтр и сохраняет его в query.
  emit('update-types', types);
};

/**
 * Передает chip-фильтры родителю.
 * @param params Состояние фильтров по отметке, дате и владельцу.
 */
const onParamsChange = (params: any): void => {
  // Сохранение query находится на уровне страницы.
  emit('update-params', params);
};

/**
 * Передает выбранные компании родителю.
 * @param company Список выбранных компаний.
 */
const onCompanyChange = (company: ModelCompany[]): void => {
  // Родитель преобразует компании в ids для запроса и query.
  emit('update-company', company);
};
</script>

<style scoped>
.filter {
  display: grid;
  gap: 10px;
}

.filter__row {
  display: flex;
  gap: 10px;
  flex-wrap: nowrap;
}

@media screen and (width <= 1500px) {
  .filter__row {
    flex-wrap: wrap-reverse;
  }
}

.filter__company {
  width: 400px;
}

.filter__features {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
}
</style>
