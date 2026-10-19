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
      height="16"
      role="img"
      tabindex="0"
      width="16"
      :aria-label="`Тип расчёта начала работ: ${indicator.label}`"
      :name="indicator.icon"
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

/** Возвращает обозначение неавтоматического расчёта без действия редактирования. */
const indicator = computed<IWorkStartCalcTypeIndicator | null>(() => {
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
});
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
