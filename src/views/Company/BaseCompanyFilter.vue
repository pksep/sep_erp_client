<template>
  <div class="filter" data-testid="BaseCompany-Filter">
    <div class="filter__row">
      <FilterType
        is="companyType"
        data-tour-id="BaseCompany-Filter-Type"
        placeholder="Тип:"
        @change="onTypesChange"
      />

      <div class="filter__attachment">
        <FilterByAttachment
          data-testid="FilterByAttachment"
          data-tour-id="BaseCompany-Filter-Attachment"
          @unmount="onAttachmentChange"
        />
      </div>
    </div>

    <div class="filter__row">
      <FilterByFeatures
        class="filter__features"
        data-tour-id="BaseCompany-Filter-Features"
        disable-sort-by-own
        @unmount="onParamsChange"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import FilterType from '@/UI/FilterType.vue';
import FilterByAttachment from '@/components/Company/FilterByAttachment.vue';
import FilterByFeatures from '@/components/Company/FilterByFeatures.vue';
import type { IFilterAttachmentList } from '@/components/Company/interfaces/interface';

const emit = defineEmits<{
  (e: 'update-types', value: string[]): void;
  (e: 'update-params', value: any): void;
  (e: 'update-attachment', value: IFilterAttachmentList): void;
  (e: 'update-parent', value: any[]): void;
}>();

const onTypesChange = (types: string[]) => {
  emit('update-types', types);
};

const onParamsChange = (params: any) => {
  emit('update-params', params);
};

const onAttachmentChange = (entity: IFilterAttachmentList) => {
  emit('update-attachment', entity);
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

.filter__attachment {
  width: 400px;
}

.filter__features {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
}
</style>
