import { computed, ref } from 'vue';
import { defineStore } from 'pinia';
import { isClientError } from '@pksep/reqi';
import {
  DownloadFileType,
  ExcelExportReportType,
  ExcelExportStatus,
  type CreateExcelExportDtoZodType,
  type ExcelExportCreated,
  type ExcelExportHistoryEntry
} from '@pksep/zod-shared';
import useExcelExportApi from '@/api/excel-export';
import loadFile from '@/utils/file/load-file';
import { showMessage } from '@/utils';

/** Возвращает пользовательское сообщение об ошибке. */
const errorMessage = (error: unknown): string =>
  isClientError(error) || error instanceof Error
    ? error.message
    : 'Не удалось выполнить действие с загрузкой.';

/** Имя, кириллица и расширение ZIP/XLSX берутся из ответа сервера. */
const downloadName = (response: Response): string => {
  const disposition = response.headers.get('content-disposition') || '';
  const encoded = disposition.match(/filename\*=UTF-8''([^;]+)/i)?.[1];
  return encoded
    ? decodeURIComponent(encoded)
    : disposition.match(/filename="?([^";]+)"?/i)?.[1] || 'download';
};

/** Определяет пользовательский раздел загрузки по типу задания очереди. */
const requestFileType = (
  request: CreateExcelExportDtoZodType
): DownloadFileType => {
  // Пока печать поддержана одним отчётом; остальные задания формируют Excel.
  return request.reportType === ExcelExportReportType.warehouseShipmentPrint
    ? DownloadFileType.print
    : DownloadFileType.excel;
};

/** История общая для страниц; сами файлы и Blob в ней не сохраняются. */
export const useExcelDownloadsStore = defineStore('excel-downloads', () => {
  const api = useExcelExportApi();
  const entries = ref<ExcelExportHistoryEntry[]>([]);
  const unreadCount = ref(0);
  const activeCount = ref(0);
  const nextCursor = ref<number | null>(null);
  const isLoading = ref(false);
  const isOpen = ref(false);
  const loadError = ref('');
  const downloadProgress = ref<Record<string, number | null>>({});
  const actionErrors = ref<Record<string, string>>({});
  const busyActions = ref<Record<string, boolean>>({});
  const controllers = new Map<string, AbortController>();
  const downloaded = new Set<string>();
  const deleted = new Set<string>();
  let generation = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let refreshing: Promise<void> | null = null;
  const isDownloading = computed(
    () => Object.keys(downloadProgress.value).length > 0
  );
  const isBusy = computed(() => activeCount.value > 0 || isDownloading.value);
  // Передача всегда одна: шапка показывает тот же фактический процент, что и карточка.
  const currentDownloadProgress = computed(
    () => Object.values(downloadProgress.value)[0] ?? null
  );

  /** История читается порциями; обновление первой страницы не выбрасывает загруженные старые дни. */
  const refresh = async (loadMore = false): Promise<void> => {
    if (refreshing) return refreshing;
    if (loadMore && !nextCursor.value) return;
    const session = generation;
    isLoading.value = true;
    refreshing = (async () => {
      try {
        const result = await api.fetchHistory(
          loadMore ? nextCursor.value! : undefined
        );
        if (session !== generation) return;
        const incoming = new Map(result.rows.map(item => [item.id, item]));
        const boundary = result.rows.at(-1)?.id;
        const older = entries.value.filter(
          item =>
            !incoming.has(item.id) &&
            (!item.expiresAt || item.expiresAt > Date.now()) &&
            (loadMore || (boundary && Number(item.id) < Number(boundary)))
        );
        entries.value = [...result.rows, ...older].sort(
          (a, b) => Number(b.id) - Number(a.id)
        );
        if (loadMore || older.length === 0)
          nextCursor.value = result.nextCursor;
        unreadCount.value = result.unreadCount;
        activeCount.value = result.activeCount;
        loadError.value = '';
        if (isOpen.value) {
          const ids = result.rows
            .filter(item => item.status === ExcelExportStatus.completed)
            .map(item => item.id);
          if (ids.length) {
            const seen = await api.markSeen(ids);
            if (session === generation) unreadCount.value = seen.unreadCount;
          }
        }
      } catch (error) {
        if (session === generation) loadError.value = errorMessage(error);
      } finally {
        if (session === generation) {
          isLoading.value = false;
          refreshing = null;
        }
      }
    })();
    return refreshing;
  };

  /** Опрос не перекрывает сам себя; закрытая панель без активных задач обновляется реже. */
  const poll = async (): Promise<void> => {
    const session = generation;
    await refresh();
    if (session === generation)
      timer = setTimeout(
        () => void poll(),
        isBusy.value || isOpen.value ? 3000 : 15000
      );
  };

  /** Смена пользователя очищает его список и останавливает клиентские скачивания. */
  const setUser = (userId: number | null): void => {
    generation++;
    clearTimeout(timer);
    controllers.forEach(controller => controller.abort());
    controllers.clear();
    downloaded.clear();
    deleted.clear();
    entries.value = [];
    downloadProgress.value = {};
    actionErrors.value = {};
    busyActions.value = {};
    unreadCount.value = activeCount.value = 0;
    isOpen.value = isLoading.value = false;
    nextCursor.value = null;
    refreshing = null;
    loadError.value = '';
    if (userId) void poll();
  };

  /** Открывает актуальный серверный список, включая экспорты до перезагрузки. */
  const open = async (): Promise<void> => {
    isOpen.value = true;
    if (refreshing) await refreshing;
    await refresh();
  };

  /** Одновременно скачивается один файл: не удерживаем несколько больших Blob. */
  const download = async (id: string): Promise<boolean> => {
    if (isDownloading.value) {
      showMessage('', 'Дождитесь текущего скачивания или отмените его.', 'i');
      return false;
    }
    const session = generation;
    const controller = new AbortController();
    controllers.set(id, controller);
    downloadProgress.value[id] = null;
    delete actionErrors.value[id];
    try {
      const response = await api.downloadExcelExport(id, controller.signal);
      const total = Number(response.headers.get('content-length'));
      const reader = response.body?.getReader();
      let blob: Blob;
      if (reader) {
        const chunks: Uint8Array[] = [];
        let received = 0;
        try {
          while (!controller.signal.aborted) {
            const { done, value } = await reader.read();
            if (done) break;
            controller.signal.throwIfAborted();
            chunks.push(value);
            received += value.byteLength;
            if (session === generation && total > 0)
              downloadProgress.value[id] = Math.min(
                99,
                Math.floor((received / total) * 100)
              );
          }
        } finally {
          reader.releaseLock();
        }
        blob = new Blob(chunks, {
          type: response.headers.get('content-type') || ''
        });
      } else blob = await response.blob();
      controller.signal.throwIfAborted();
      if (session !== generation) return false;
      loadFile(blob, downloadName(response));
      downloaded.add(id);
      return true;
    } catch (error) {
      if (!controller.signal.aborted && session === generation) {
        actionErrors.value[id] = errorMessage(error);
        showMessage('', actionErrors.value[id], 'e');
      }
      return false;
    } finally {
      if (session === generation) {
        controllers.delete(id);
        delete downloadProgress.value[id];
      }
    }
  };

  /** Общая обработка действий не скрывает карточку при отказе сервера. */
  const action = async (
    id: string,
    execute: () => Promise<void>
  ): Promise<void> => {
    if (busyActions.value[id]) return;
    const session = generation;
    busyActions.value[id] = true;
    delete actionErrors.value[id];
    try {
      await execute();
      if (session === generation) {
        if (refreshing) await refreshing;
        await refresh();
      }
    } catch (error) {
      if (session === generation) actionErrors.value[id] = errorMessage(error);
    } finally {
      if (session === generation) delete busyActions.value[id];
    }
  };

  /** Отмена передачи сохраняет готовый файл; отмена формирования останавливает задание. */
  const cancel = async (id: string): Promise<void> => {
    if (controllers.has(id)) {
      controllers.get(id)!.abort();
      return;
    }
    await action(id, () => api.cancelExport(id));
  };

  /** Удаление не затрагивает уже сохранённую копию на компьютере. */
  const remove = async (id: string): Promise<void> => {
    controllers.get(id)?.abort();
    const session = generation;
    await action(id, async () => {
      await api.removeExport(id);
      if (session === generation) deleted.add(id);
      if (session === generation)
        entries.value = entries.value.filter(item => item.id !== id);
    });
  };

  /** Сообщает о принятии задания сразу; затем продолжает ожидание и автоматическое скачивание. */
  const startCreated = async (
    createJob: () => Promise<ExcelExportCreated>,
    fileType: DownloadFileType,
    onQueued?: () => void
  ): Promise<boolean> => {
    const session = generation;
    try {
      const created = await createJob();
      if (session !== generation) return false;
      activeCount.value++;
      showMessage('', 'Файл поставлен в общую очередь', 'i');
      onQueued?.();
      void refresh();
      let state = await api.fetchExcelExportState(created.id);
      while (
        [
          ExcelExportStatus.queued,
          ExcelExportStatus.processing,
          ExcelExportStatus.cancelling
        ].includes(state.status)
      ) {
        await new Promise(resolve => setTimeout(resolve, 1500));
        if (session !== generation) return false;
        state = await api.fetchExcelExportState(created.id);
      }
      if (
        session !== generation ||
        state.status === ExcelExportStatus.cancelled
      )
        return false;
      if (state.status === ExcelExportStatus.failed)
        throw new Error('Ошибка формирования');
      // Автоматические скачивания ждут своей очереди, не удерживая в памяти несколько файлов.
      while (isDownloading.value && session === generation) {
        await new Promise(resolve => setTimeout(resolve, 250));
      }
      if (session !== generation || deleted.has(created.id)) return false;
      const saved = downloaded.has(created.id) || (await download(created.id));
      if (saved)
        showMessage(
          '',
          fileType === DownloadFileType.print
            ? 'PDF-файл готов'
            : `Excel-файл готов: ${state.rowCount || 0} строк`,
          's'
        );
      return saved;
    } catch (error) {
      if (session === generation) showMessage('', errorMessage(error), 'e');
      return false;
    } finally {
      if (session === generation) void refresh();
    }
  };

  /** Запускает обычный отчёт по его типизированному контракту. */
  const start = async (
    request: CreateExcelExportDtoZodType,
    onQueued?: () => void
  ): Promise<boolean> =>
    startCreated(
      () => api.createExcelExport(request),
      requestFileType(request),
      onQueued
    );

  /** Ставит сохранение прежнего печатного представления в ту же очередь. */
  const startPrint = async (snapshot: Blob): Promise<boolean> =>
    startCreated(() => api.createPrintExport(snapshot), DownloadFileType.print);

  return {
    entries,
    unreadCount,
    activeCount,
    nextCursor,
    isLoading,
    isOpen,
    loadError,
    downloadProgress,
    actionErrors,
    busyActions,
    isDownloading,
    isBusy,
    currentDownloadProgress,
    setUser,
    refresh,
    open,
    download,
    cancel,
    remove,
    start,
    startPrint
  };
});
