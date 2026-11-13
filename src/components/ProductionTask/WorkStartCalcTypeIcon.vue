<template>
  <YTooltip
    v-if="indicator"
    class="work-start-calc-type-icon"
    hint-class="work-start-calc-type-icon__hint"
    position="top-center"
    :data-testid="props.dataTestid"
    :hint="indicator.label"
    :hint-gap="6"
  >
    <Icon
      role="img"
      tabindex="0"
      :aria-label="`Тип расчёта начала работ: ${indicator.label}`"
      :height="16"
      :name="indicator.icon"
      :width="16"
    />
  </YTooltip>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { Icon, IconNameEnum, Tooltip as YTooltip } from '@pksep/yui';
import { WorkStartCalcType } from '@pksep/zod-shared';
import { WorkStartCalcTypeLabelEnum } from '@/utils/enums';
import type {
  IWorkStartCalcTypeIconProps,
  IWorkStartCalcTypeIndicator
} from './interface/work-start-calc-type-icon';

const props = defineProps<IWorkStartCalcTypeIconProps>();

/** Обозначает ручное начало или неавтоматический расчёт без действия редактирования. */
const indicator = computed<IWorkStartCalcTypeIndicator | null>(
  (): IWorkStartCalcTypeIndicator | null => {
    // Ручная дата — отдельный признак; она не меняет тип расчёта операции.
    if (props.isManualStartTime) {
      return {
        icon: IconNameEnum.hand,
        label: 'Начало работ задано вручную'
      };
    }

    // Перемещение не фиксирует дату и не меняет автоматический тип расчёта.
    if (
      props.isManualQueuePosition &&
      props.workStartCalcType === WorkStartCalcType.automatic
    ) {
      return {
        icon: IconNameEnum.hand,
        label: 'Положение в очереди задано вручную'
      };
    }

    // Подписи совпадают с настройками техоперации; неизвестный тип не угадываем.
    switch (props.workStartCalcType) {
      case WorkStartCalcType.prevOperationReadinessDate:
        return {
          icon: IconNameEnum.hand,
          label: WorkStartCalcTypeLabelEnum.prevOperationReadinessDate
        };
      case WorkStartCalcType.nextOperationWorkStart:
        return {
          icon: IconNameEnum.hand,
          label: WorkStartCalcTypeLabelEnum.nextOperationWorkStart
        };
      case WorkStartCalcType.byStockOrderDate:
        return {
          icon: IconNameEnum.hand,
          label: WorkStartCalcTypeLabelEnum.byStockOrderDate
        };
      case WorkStartCalcType.byDeficitChildren:
        return {
          icon: IconNameEnum.hand,
          label: WorkStartCalcTypeLabelEnum.byDeficitChildren
        };
      default:
        return null;
    }
  }
);
</script>

<style scoped>
.work-start-calc-type-icon {
  position: absolute;
  top: 6px;
  right: 6px;
  display: flex;
  color: var(--text-link);
}

:global(.tooltip-yui-kit__hint.work-start-calc-type-icon__hint) {
  border-radius: 8px;
}
</style>
