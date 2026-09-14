import { computed, ref } from 'vue';
import type { CreateExcelExportDtoZodType } from '@pksep/zod-shared';
import { useExcelDownloadsStore } from '@/stores/excel-downloads';

/** Локальная блокировка кнопки, общий жизненный цикл ведёт панель загрузок. */
const useExcelExport = () => {
  const downloads = useExcelDownloadsStore();
  const isExporting = ref(false);
  const exportDisabledReason = computed(() =>
    isExporting.value ? 'Файл формируется. Дождитесь завершения экспорта.' : ''
  );

  /** Возвращает принятие задания, чтобы закрыть выбор; повторный запуск блокирует до завершения. */
  const startExcelExport = async (
    request: CreateExcelExportDtoZodType
  ): Promise<boolean> => {
    if (isExporting.value) return false;
    isExporting.value = true;
    return new Promise<boolean>(resolve => {
      // После queued окно уже можно закрыть; наблюдение и скачивание остаются в общем store.
      void downloads
        .start(request, () => resolve(true))
        .catch(() => false)
        .finally(() => {
          isExporting.value = false;
          // До queued ошибка оставляет выбор открытым; после queued результат уже возвращён.
          resolve(false);
        });
    });
  };

  return { exportDisabledReason, isExporting, startExcelExport };
};
export default useExcelExport;
