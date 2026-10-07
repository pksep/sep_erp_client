<template>
  <TableExcelExportControl
    ref="control"
    button-icon="printer"
    button-label="Столбцы для печати"
    class="no-print"
    submit-label="Печатать"
    :button-size="props.buttonSize"
    :column-definitions="columns"
    :data-testid="props.dataTestid"
    :disabled="props.disabled"
    :right-modal="props.rightModal"
    :side-panel="!props.rightModal"
    :side-panel-container="props.sidePanelContainer"
    :side-panel-target="props.sidePanelTarget || props.printTarget"
    :submit-selection="submitPrint"
    @selection-visibility-change="refreshColumns"
  />
</template>

<script setup lang="ts">
import { nextTick, ref, watch } from 'vue';
import TableExcelExportControl from './TableExcelExportControl.vue';
import type { HtmlTablePrintControlProps } from './interface/html-table-print-control';
import type { HtmlPrintColumns } from '@/utils/print/interface/html-table-columns';
import { getHtmlPrintColumns } from '@/utils/print/html-table-columns';
import { useNotificationsStore } from '@/stores/notifications';
import { showMessage } from '@/utils/helpers/show-message';

const props = withDefaults(defineProps<HtmlTablePrintControlProps>(), {
  buttonSize: 'small',
  dataTestid: 'HtmlTablePrint',
  disabled: false,
  rightModal: false
});

const columns = ref<HtmlPrintColumns>({});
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
  if (!isOpen) return;

  const target = document.querySelector<HTMLElement>(props.printTarget);

  columns.value =
    props.columnDefinitions ?? (target ? getHtmlPrintColumns(target) : {});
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
    await props.printAction(new Set(fields));

    return true;
  } catch {
    showMessage('', 'Не удалось подготовить печать. Попробуйте ещё раз.', 'e');

    return false;
  } finally {
    notificationsStore.removeUserActionNotified(notificationId);
  }
};
</script>
