<template>
  <YBaseFilter
    v-model="model"
    default-option="Все"
    title="Тип сущности:"
    is-posible-to-clear
    is-search
    is-use-anchor
    :options="options"
  />
</template>

<script setup lang="ts" generic="T extends ActionHistoryType">
import type { ActionHistoryType } from '@/extensions/actions/interface';
import { IOption } from '@/components/interface';
import { IFilterActionTypeProps } from '@/UI/Filters/interface';
import { $tt } from '@/utils/translate';
import { ActionEntityTypes } from '@pksep/zod-shared';
import { computed } from 'vue';

const props = withDefaults(defineProps<IFilterActionTypeProps>(), {
  dataTestid: 'FilterActionType',
  includeCategory: () => [
    ActionEntityTypes.product,
    ActionEntityTypes.cbed,
    ActionEntityTypes.rack,
    ActionEntityTypes.shcomplit,
    ActionEntityTypes.detal,
    ActionEntityTypes.equipment,
    ActionEntityTypes.document,
    ActionEntityTypes.document_folder,
    ActionEntityTypes.material,
    ActionEntityTypes.instrument,
    ActionEntityTypes.shipment,
    ActionEntityTypes.tech_process,
    ActionEntityTypes.inventary,
    ActionEntityTypes.metaloworking,
    ActionEntityTypes.ass,
    ActionEntityTypes.assembly_kit,
    ActionEntityTypes.stock_order,
    ActionEntityTypes.stock_order_item,
    ActionEntityTypes.operation,
    ActionEntityTypes.mark,
    ActionEntityTypes.user,
    ActionEntityTypes.role,
    ActionEntityTypes.issue,
    ActionEntityTypes.movement_object,
    ActionEntityTypes.waybill,
    ActionEntityTypes.deliveries,
    ActionEntityTypes.production_task,
    ActionEntityTypes.type_operation,
    ActionEntityTypes.revision,
    ActionEntityTypes.type_material,
    ActionEntityTypes.subtype_material
  ]
});

const model = defineModel<T | null>();

const getActionEntityLabel = (entityType: ActionHistoryType): string => {
  return $tt(`entityNames.${entityType}`);
};

const options = computed(() => {
  let result: IOption<ActionHistoryType>[] = [];

  for (const key of [
    ...props.includeCategory,
    ...(props.additionalCategories || [])
  ]) {
    const i18nValue = getActionEntityLabel(key);

    if (i18nValue === `entityNames.${key}`) continue;

    result.push({
      key,
      value: i18nValue
    });
  }

  result = result.sort((a, b) => a.value.localeCompare(b.value));

  return result;
});
</script>
