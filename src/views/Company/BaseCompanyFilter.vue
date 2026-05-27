<template>
  <div class="filter" data-testid="BaseCompany-Filter">
    <div class="filter__row">
      <FilterType
        is="companyType"
        data-tour-id="BaseCompany-Filter-Type"
        placeholder="Тип:"
        :selected-values="props.initialTypes"
        @change="onTypesChange"
      />

      <div class="filter__attachment">
        <FilterByAttachment
          data-testid="FilterByAttachment"
          data-tour-id="BaseCompany-Filter-Attachment"
          :initial-attachment-ids="props.initialAttachmentIds"
          @unmount="onAttachmentChange"
        />
      </div>
    </div>

    <div class="filter__row">
      <FilterByFeatures
        class="filter__features"
        data-tour-id="BaseCompany-Filter-Features"
        disable-sort-by-own
        :initial-filter-params="props.initialFeatureParams"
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

const props = withDefaults(
  defineProps<{
    initialTypes?: string[];
    initialFeatureParams?: {
      isSortedByAttention?: boolean;
      isSortedByDate?: boolean;
      isSortedByOwn?: boolean;
    };
    initialAttachmentIds?: {
      equipmentIds?: number[];
      instrumentIds?: number[];
      inventaryIds?: number[];
      materialIds?: number[];
    };
  }>(),
  {
    initialTypes: () => [],
    initialFeatureParams: () => ({}),
    initialAttachmentIds: () => ({})
  }
);

const emit = defineEmits<{
  (e: 'update-types', value: string[]): void;
  (e: 'update-params', value: any): void;
  (e: 'update-attachment', value: IFilterAttachmentList): void;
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
 * Передает выбранные связанные объекты родителю.
 * @param entity Списки выбранных объектов по категориям.
 */
const onAttachmentChange = (entity: IFilterAttachmentList): void => {
  // Родитель преобразует выбранные объекты в ids для запроса и query.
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
