<template>
  <article class="download-file" :data-testid="`Downloads-File-${entry.id}`">
    <div class="download-file__row">
      <DownloadFileIcon :loading="active || transferring" :percent="progress" />
      <div class="download-file__info">
        <span class="download-file__name" :title="fileName">{{
          fileName
        }}</span>
        <div class="download-file__meta">
          <span v-if="statusLabel" class="download-file__status">{{
            statusLabel
          }}</span>
          <span v-if="size" class="download-file__size">{{ size }}</span>
          <button
            v-if="active || transferring"
            class="download-file__link"
            title="Остановить загрузку"
            :disabled="
              actionBusy || entry.status === ExcelExportStatus.cancelling
            "
            @click="downloads.cancel(entry.id)"
          >
            Остановить загрузку
          </button>
          <button
            v-else-if="entry.status === ExcelExportStatus.completed"
            class="download-file__link"
            :disabled="!canDownload"
            @click="downloads.download(entry.id)"
          >
            Скачать
          </button>
        </div>
      </div>
      <button
        v-if="!active && !transferring"
        class="download-file__delete"
        title="Удалить файл из загрузок"
        :aria-label="`Удалить ${fileName}`"
        :disabled="actionBusy"
        @click="downloads.remove(entry.id)"
      >
        <YIcon name="trash" :height="24" :width="24" />
      </button>
    </div>
    <p v-if="visibleError" class="download-file__error" role="status">
      {{ visibleError }}
    </p>
  </article>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { ExcelExportStatus } from '@pksep/zod-shared';
import { useI18n } from 'vue-i18n';
import { useExcelDownloadsStore } from '@/stores/excel-downloads';
import DownloadFileIcon from './DownloadFileIcon.vue';
import type { DownloadFileCardProps } from './interface/interfaces';

const props = defineProps<DownloadFileCardProps>();
const downloads = useExcelDownloadsStore();
const { t } = useI18n();
const fileName = computed(
  (): string =>
    props.entry.fileName ||
    t(`excelExport.reportTitles['${props.entry.reportType}']`)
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
// Ошибка формирования и отмена уже обозначены статусом. Ошибки других действий не скрываем.
const visibleError = computed(
  () =>
    downloads.actionErrors[props.entry.id] ||
    ([ExcelExportStatus.cancelled, ExcelExportStatus.failed].includes(
      props.entry.status
    )
      ? ''
      : props.entry.error)
);
// Размер относится ко всему файлу; процент рядом показывает долю полученных байтов.
const size = computed(() => {
  const bytes = props.entry.sizeBytes;
  if (bytes === undefined) return '';
  return bytes < 1024
    ? `${bytes} B`
    : bytes < 1024 ** 2
      ? `${(bytes / 1024).toFixed(1)} Kb`
      : `${(bytes / 1024 ** 2).toFixed(1)} Mb`;
});
const statusLabel = computed(() => {
  if (transferring.value)
    return progress.value === null ? 'Скачивание…' : `${progress.value}%`;
  // До передачи размер/процент формирования неизвестны; не выдаём ожидание за 0%.
  return {
    [ExcelExportStatus.queued]: 'В очереди',
    [ExcelExportStatus.processing]: '',
    [ExcelExportStatus.cancelling]: 'Остановка…',
    [ExcelExportStatus.cancelled]: 'Отменено',
    [ExcelExportStatus.completed]: '',
    [ExcelExportStatus.failed]: 'Ошибка формирования'
  }[props.entry.status];
});
</script>

<style scoped>
.download-file {
  padding: 10px;
  border-radius: 10px;
  background: var(--action-primary-bg, #77a6ff);
  color: var(--text-on-brand, #fff);
  min-width: 0;
}
.download-file + .download-file {
  margin-top: 10px;
}
.download-file__row {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}
.download-file__info {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-width: 0;
  gap: 4px;
}
.download-file__name {
  font-size: 14px;
  line-height: 16px;
  font-weight: 400;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.download-file__meta {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 4px 10px;
  font-size: 12px;
  font-weight: 400;
  line-height: 14px;
}
.download-file__link,
.download-file__delete {
  all: unset;
  color: inherit;
  cursor: pointer;
}
.download-file__link {
  white-space: nowrap;
  text-decoration: underline;
}
.download-file__delete {
  display: flex;
  flex: 0 0 24px;
}
.download-file__link:disabled,
.download-file__delete:disabled {
  cursor: default;
  opacity: 0.65;
}
.download-file__link:focus-visible,
.download-file__delete:focus-visible {
  outline: 2px solid var(--text-on-brand, #fff);
  outline-offset: 3px;
  border-radius: 4px;
}
.download-file__error {
  margin: 4px 0 0 42px;
  font-size: 12px;
  font-weight: 400;
  overflow-wrap: anywhere;
}
</style>
