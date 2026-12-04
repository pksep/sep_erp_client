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
    <WorkStartTimePinIcon
      v-if="indicator.icon === IconNameEnum.pin"
      role="img"
      tabindex="0"
      :aria-label="indicator.label"
    />
    <Icon
      v-else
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
import WorkStartTimePinIcon from './WorkStartTimePinIcon.vue';
import type {
  IWorkStartCalcTypeIconProps,
  IWorkStartCalcTypeIndicator
} from './interface/work-start-calc-type-icon';

const props = defineProps<IWorkStartCalcTypeIconProps>();

/** Обозначает отсутствие минутного запаса, ручную дату или тип расчёта. */
const indicator = computed<IWorkStartCalcTypeIndicator | null>(
  (): IWorkStartCalcTypeIndicator | null => {
    if (props.equipmentStart)
      return {
        icon: IconNameEnum.hand,
        label: 'Начало работ задаётся в ПЗ по оборудованию'
      };

    // Расчётное начало уже учитывает срок текущей операции, её норму и календарь.
    // Сравниваем исходные даты до округления просрочки для отображения.
    if (
      props.workStartCalcType === WorkStartCalcType.automatic &&
      !props.isManualStartTime &&
      props.startTime &&
      props.calculatedStartTime
    ) {
      const start = new Date(props.startTime).getTime();
      const latestStart = new Date(props.calculatedStartTime).getTime();

      if (
        Number.isFinite(start) &&
        Number.isFinite(latestStart) &&
        start + 60000 > latestStart
      )
        return {
          icon: IconNameEnum.pin,
          label: 'Сущность не может быть подвинута'
        };
    }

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
