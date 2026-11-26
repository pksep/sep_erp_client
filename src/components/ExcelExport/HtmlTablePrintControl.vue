<template>
  <TableExcelExportControl
    ref="control"
    button-icon="printer"
    button-type="outline"
    class="no-print"
    submit-label="Печать"
    :button-label="props.buttonLabel"
    :button-size="props.buttonSize"
    :column-definitions="columns"
    :data-testid="props.dataTestid"
    :disabled="props.disabled"
    :right-modal="props.rightModal"
    :selection-key="props.selectionKey"
    :side-panel="!props.rightModal"
    :side-panel-container="props.sidePanelContainer"
    :side-panel-target="props.sidePanelTarget || props.printTarget"
    :submit-selection="submitPrint"
    @selection-visibility-change="refreshColumns"
  />
</template>

<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue';
import TableExcelExportControl from './TableExcelExportControl.vue';
import type { HtmlTablePrintControlProps } from './interface/html-table-print-control';
import type { HtmlPrintColumns } from '@/utils/print/interface/html-table-columns';
import {
  getHtmlPrintColumns,
  getHtmlPrintColumnSelection
} from '@/utils/print/html-table-columns';
import { useNotificationsStore } from '@/stores/notifications';
import { showMessage } from '@/utils/helpers/show-message';

const props = withDefaults(defineProps<HtmlTablePrintControlProps>(), {
  buttonSize: 'small',
  dataTestid: 'HtmlTablePrint',
  disabled: false,
  rightModal: false,
  selectionMode: 'html',
  buttonLabel: 'Печать'
});

const fallbackColumns = ref<HtmlPrintColumns>({});
// Штатное описание Excel определяет подписи, группы и порядок без преобразований.
const columns = computed<HtmlPrintColumns>(
  () => props.columnDefinitions ?? fallbackColumns.value
);
const control = ref<InstanceType<typeof TableExcelExportControl> | null>(null);
const notificationsStore = useNotificationsStore();

// При загрузке новой таблицы или открытии настроек прежний выбор больше не актуален.
watch(
  () => props.disabled,
  disabled => {
    if (disabled) control.value?.closeColumnSelection();
  }
);

/** Читает актуальные столбцы при открытии: настройки и тип таблицы могли измениться. */
const refreshColumns = (isOpen: boolean): void => {
  if (!isOpen || props.columnDefinitions) return;

  const target = document.querySelector<HTMLElement>(props.printTarget);

  // У производственного пути Excel не имеет выбора; оставляем его прежние колонки.
  fallbackColumns.value = target ? getHtmlPrintColumns(target) : {};
};

/** Передаёт независимый выбор штатной локальной печати, без очереди Excel. */
const submitPrint = async (fields: string[]): Promise<boolean> => {
  const notificationId = -Date.now();

  notificationsStore.addUserActionNotified({
    id: notificationId,
    title: 'Печать',
    message: 'Подготавливаем печать…',
    type: 'i'
  });

  try {
    await nextTick();
    const selected = new Set(fields);
    const target = document.querySelector<HTMLElement>(props.printTarget);
    const printSelection =
      props.columnDefinitions && props.selectionMode === 'html' && target
        ? getHtmlPrintColumnSelection(target, selected)
        : selected;

    if (printSelection.size === 0) {
      showMessage(
        '',
        'В текущей таблице нет выбранных столбцов для печати.',
        'e'
      );

      return false;
    }

    await props.printAction(printSelection);

    return true;
  } catch {
    showMessage('', 'Не удалось подготовить печать. Попробуйте ещё раз.', 'e');

    return false;
  } finally {
    notificationsStore.removeUserActionNotified(notificationId);
  }
};
</script>
