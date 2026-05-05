<template>
  <div class="filter" data-testid="BaseContact-Filter">
    <div class="filter__row">
      <FilterType
        is="companyType"
        data-tour-id="BaseContact-Filter-Type"
        placeholder="Тип:"
        @change="onTypesChange"
      />

      <div class="filter__company">
        <FilterByCompany
          data-testid="FilterByCompany"
          data-tour-id="BaseContact-Filter-Company"
          @unmount="onCompanyChange"
        />
      </div>
    </div>

    <div class="filter__row">
      <FilterByFeatures
        class="filter__features"
        data-tour-id="BaseContact-Filter-Features"
        disable-sort-by-own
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

const emit = defineEmits<{
  (e: 'update-types', value: string[]): void;
  (e: 'update-params', value: any): void;
  (e: 'update-company', value: ModelCompany[]): void;
  (e: 'update-parent', value: any[]): void;
}>();

const onTypesChange = (types: string[]) => {
  emit('update-types', types);
};

const onParamsChange = (params: any) => {
  emit('update-params', params);
};

const onCompanyChange = (company: ModelCompany[]) => {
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
