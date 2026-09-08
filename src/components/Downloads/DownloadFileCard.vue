<template>
  <article class="download-file" :data-testid="`Downloads-File-${entry.id}`">
    <div class="download-file__row">
      <button
        class="download-file__main"
        :disabled="!canDownload"
        :title="fileName"
        @click="downloads.download(entry.id)"
      >
        <DownloadFileIcon
          :is-me-sender="false"
          :is-loaded="!active && !transferring"
          :percent="progress"
          icon="download"
        />
        <span class="download-file__info">
          <span class="download-file__name">{{ fileName }}</span>
          <span class="download-file__size"
            >{{ statusLabel
            }}<template v-if="size"> · {{ size }}</template></span
          >
        </span>
      </button>
      <button
        v-if="active || transferring"
        class="download-file__action"
        :disabled="actionBusy || entry.status === ExcelExportStatus.cancelling"
        :aria-label="`Отменить загрузку ${fileName}`"
        title="Отменить загрузку"
        @click="downloads.cancel(entry.id)"
      >
        <YIcon name="cross-small" :width="24" :height="24" />
      </button>
      <button
        v-else
        class="download-file__action"
        :disabled="actionBusy"
        :aria-label="`Удалить ${fileName}`"
        title="Удалить файл из загрузок"
        @click="downloads.remove(entry.id)"
      >
        <YIcon name="trash" :width="24" :height="24" />
      </button>
    </div>
    <p
      v-if="downloads.actionErrors[entry.id] || entry.error"
      class="download-file__error"
      role="status"
    >
      {{ downloads.actionErrors[entry.id] || entry.error }}
    </p>
  </article>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { ExcelExportReportTitles, ExcelExportStatus } from '@pksep/zod-shared';
import { useExcelDownloadsStore } from '@/stores/excel-downloads';
import DownloadFileIcon from './DownloadFileIcon.vue';
import type { DownloadFileCardProps } from './interface/interfaces';

const props = defineProps<DownloadFileCardProps>();
const downloads = useExcelDownloadsStore();
const fileName = computed(
  () => props.entry.fileName || ExcelExportReportTitles[props.entry.reportType]
);
const active = computed(() =>
  [
    ExcelExportStatus.queued,
    ExcelExportStatus.processing,
    ExcelExportStatus.cancelling
  ].includes(props.entry.status)
);
const transferring = computed(() =>
  Object.hasOwn(downloads.downloadProgress, props.entry.id)
);
const progress = computed(
  () => downloads.downloadProgress[props.entry.id] ?? null
);
const actionBusy = computed(() =>
  Boolean(downloads.busyActions[props.entry.id])
);
const canDownload = computed(
  () =>
    props.entry.status === ExcelExportStatus.completed &&
    !downloads.isDownloading &&
    !actionBusy.value
);
const size = computed(() => {
  const bytes = props.entry.sizeBytes;
  if (bytes === undefined) return '';
  return bytes < 1024
    ? `${bytes} Б`
    : bytes < 1024 ** 2
      ? `${(bytes / 1024).toFixed(1)} КБ`
      : `${(bytes / 1024 ** 2).toFixed(1)} МБ`;
});
const statusLabel = computed(() => {
  if (transferring.value)
    return progress.value === null
      ? 'Скачивание…'
      : `Скачивание ${progress.value}%`;
  return {
    [ExcelExportStatus.queued]: 'В очереди',
    [ExcelExportStatus.processing]: 'Формирование…',
    [ExcelExportStatus.cancelling]: 'Отмена…',
    [ExcelExportStatus.cancelled]: 'Отменено',
    [ExcelExportStatus.completed]: 'Скачать',
    [ExcelExportStatus.failed]: 'Ошибка формирования'
  }[props.entry.status];
});
</script>

<style scoped>
/* Геометрия и типографика MessageBubbleFiles из чата, без его служебных данных сообщения. */
.download-file {
  padding-block: 10px;
  min-width: 0;
}
.download-file__row {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}
.download-file__main {
  all: unset;
  display: flex;
  align-items: center;
  gap: 4px;
  flex: 1;
  min-width: 0;
  cursor: pointer;
}
.download-file__main:disabled {
  cursor: default;
}
.download-file__main :deep(svg) {
  flex: 0 0 48px;
}
.download-file__info {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.download-file__name {
  font-size: 16px;
  line-height: 100%;
  font-weight: 400;
  margin-right: 10px;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  color: var(--text-primary);
}
.download-file__size {
  font-size: 12px;
  font-weight: 400;
  line-height: 100%;
  margin-top: 4px;
  color: var(--text-secondary, #757d8a);
}
.download-file__action {
  all: unset;
  display: flex;
  cursor: pointer;
  color: var(--text-secondary, #757d8a);
  flex: 0 0 24px;
}
.download-file__action:hover {
  color: var(--text-link, #407bff);
}
.download-file__action:disabled {
  cursor: default;
  color: var(--text-disabled);
}
.download-file__main:focus-visible,
.download-file__action:focus-visible {
  outline: 2px solid var(--text-link, #407bff);
  outline-offset: 3px;
  border-radius: 4px;
}
.download-file__error {
  margin: 4px 0 0 52px;
  font-size: 12px;
  color: var(--status-error);
}
</style>
