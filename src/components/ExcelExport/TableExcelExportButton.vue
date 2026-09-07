<template>
  <YTooltip
    class="table-excel-export-button"
    position="top-center"
    :class="$attrs.class"
    :hint="disabledReason"
    :is-can-show="Boolean(disabledReason)"
  >
    <YButton
      v-bind="$attrs"
      size="small"
      :aria-label="
        disabledReason
          ? `Экспорт в EXCEL. ${disabledReason}`
          : 'Экспорт в EXCEL'
      "
      :disabled="props.disabled || isExporting"
      @click="handleExport"
    >
      Экспорт в EXCEL
    </YButton>
  </YTooltip>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import useExcelExport from '@/extensions/excel-export/use-excel-export';
import type { TableExcelExportButtonProps } from './interface/table-excel-export-button';

defineOptions({ inheritAttrs: false });
const props = withDefaults(defineProps<TableExcelExportButtonProps>(), {
  disabled: false,
  disabledReason: 'Дождитесь загрузки таблицы или обновите её после ошибки'
});
const { isExporting, exportDisabledReason, startExcelExport } =
  useExcelExport();
const disabledReason = computed(() =>
  isExporting.value
    ? exportDisabledReason.value
    : props.disabled
      ? props.disabledReason
      : ''
);

/** Отправляет текущие фильтры в штатную очередь, не копируя строки из браузера. */
const handleExport = async (): Promise<void> => {
  // Блокируем повторный запуск и снимаем параметры именно в момент нажатия.
  if (props.disabled || isExporting.value) return;
  await startExcelExport(props.createRequest());
};
</script>

<style scoped>
.table-excel-export-button {
  display: inline-flex;
  flex-shrink: 0;
}
</style>
