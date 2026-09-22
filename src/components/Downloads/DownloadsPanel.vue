<template>
  <ModalRight
    class="downloads-panel"
    data-testid="DownloadsPanel"
    width="min(587px, 100vw)"
    display-close-btn
    :open="downloads.isOpen"
    @unmount-close="downloads.isOpen = false"
  >
    <template #title>Загрузки</template>
    <YSwitch
      class="downloads-panel__switch"
      data-testid="DownloadsPanel-Type-Switch"
      theme="contrast"
      :default-value="EXCEL_LABEL"
      :items="DOWNLOAD_TYPE_LABELS"
      @change="handleTypeChange"
    />
    <div v-if="downloads.loadError" class="downloads-panel__empty" role="alert">
      {{ downloads.loadError }}
      <YButton size="small" type="outline" @click="downloads.refresh()"
        >Повторить</YButton
      >
    </div>
    <div v-else-if="!filteredEntries.length" class="downloads-panel__empty">
      {{ emptyLabel }}
      <YButton
        v-if="downloads.nextCursor"
        size="small"
        type="outline"
        :disabled="downloads.isLoading"
        @click="downloads.refresh(true)"
        >Показать ещё</YButton
      >
    </div>
    <div v-else class="downloads-panel__list">
      <section v-for="group in groups" :key="group.key">
        <h3 class="downloads-panel__date">{{ group.label }}</h3>
        <DownloadFileCard
          v-for="entry in group.entries"
          :key="entry.id"
          :entry="entry"
        />
      </section>
      <YButton
        v-if="downloads.nextCursor"
        size="small"
        type="outline"
        :disabled="downloads.isLoading"
        @click="downloads.refresh(true)"
        >Показать ещё</YButton
      >
    </div>
    <template #bottom>
      <div class="center_block">
        <YButton type="outline" @click="downloads.isOpen = false"
          >Закрыть</YButton
        >
      </div>
    </template>
  </ModalRight>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import {
  DownloadFileType,
  type ExcelExportHistoryEntry
} from '@pksep/zod-shared';
import ModalRight from '@/UI/ModalRight.vue';
import { useExcelDownloadsStore } from '@/stores/excel-downloads';
import type { ISwitchEmitItem } from '@/extensions/interface/interface';
import DownloadFileCard from './DownloadFileCard.vue';
import type { DownloadDayGroup } from './interface/interfaces';

const EXCEL_LABEL = 'Экспорт в Excel';
const PRINT_LABEL = 'Печать';
const DOWNLOAD_TYPE_LABELS = [EXCEL_LABEL, PRINT_LABEL];

const downloads = useExcelDownloadsStore();
const activeType = ref<DownloadFileType>(DownloadFileType.excel);
const dayFormat = new Intl.DateTimeFormat('ru-RU', {
  day: 'numeric',
  month: 'long'
});
/** Возвращает только записи выбранного раздела модалки. */
const filteredEntries = computed<ExcelExportHistoryEntry[]>(() => {
  // Тип приходит из серверной истории и одинаков для активных и готовых файлов.
  return downloads.entries.filter(entry => entry.fileType === activeType.value);
});

/** Показывает отдельное пустое состояние для Excel и печати. */
const emptyLabel = computed<string>(() => {
  // Подпись объясняет отсутствие файлов именно в открытом разделе.
  return activeType.value === DownloadFileType.print
    ? 'Печатных файлов пока нет'
    : 'Экспортов в Excel пока нет';
});

/** Группирует отфильтрованные загрузки по локальному календарному дню. */
const groups = computed<DownloadDayGroup[]>(() => {
  // Ключ дня учитывает год; подпись соответствует «12 сентября» в локальном времени пользователя.
  const grouped = new Map<string, DownloadDayGroup>();
  for (const entry of filteredEntries.value) {
    const date = new Date(entry.createdAt);
    const key = `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
    if (!grouped.has(key))
      grouped.set(key, { key, label: dayFormat.format(date), entries: [] });
    grouped.get(key)!.entries.push(entry);
  }
  return [...grouped.values()];
});

/** Переключает список между сохранёнными Excel-файлами и печатными PDF. */
const handleTypeChange = (item: ISwitchEmitItem<string>): void => {
  // YSwitch возвращает подпись выбранного раздела.
  activeType.value =
    item.value === PRINT_LABEL
      ? DownloadFileType.print
      : DownloadFileType.excel;
};
</script>

<style scoped>
/* Шаблон NotificationModal: те же границы, прокрутка и нижняя кнопка. */
.downloads-panel {
  width: min(587px, 100vw);
  min-width: 0;
  max-width: 100vw;
  overflow: hidden;
  grid-template-columns: minmax(0, 1fr);
  grid-template-rows: minmax(0, 1fr);
}
/* Длинное имя файла не участвует в расчёте ширины оболочки ModalRight. */
.downloads-panel :deep(.modal-yui-kit__modal-content) {
  width: 100%;
  min-width: 0;
  max-width: 100%;
  min-height: 0;
  height: 100%;
  overflow: hidden;
}
.downloads-panel :deep(.modal-right__content) {
  /* Вписываемся в оболочку с учётом её рамки, а не во всю высоту экрана. */
  height: 100%;
  max-height: 100%;
  box-sizing: border-box;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}
.downloads-panel :deep(.modal-right__main) {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow-y: auto;
  overflow-x: hidden;
}
.downloads-panel :deep(.modal-right__bottom) {
  /* Стандартный отступ задаёт content; sticky не должен добавлять его второй раз. */
  bottom: 0;
  flex-shrink: 0;
}
.downloads-panel__switch {
  flex-shrink: 0;
  align-self: flex-start;
  margin-bottom: 10px;
}
.downloads-panel__list {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  /* Зазор слева от полосы прокрутки, без сдвига шапки и нижней панели. */
  padding-inline-end: 10px;
}
.downloads-panel__date {
  text-align: center;
  color: var(--text-secondary, #757d8a);
  font-size: 14px;
  font-weight: 700;
  margin: 10px 0;
}
.downloads-panel__empty {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 10px;
  align-items: center;
  justify-content: center;
}
</style>
