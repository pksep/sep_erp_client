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

  /** Повторный клик не создаёт дубликат; отмена и ошибка сохраняют выбранные столбцы. */
  const startExcelExport = async (
    request: CreateExcelExportDtoZodType
  ): Promise<boolean> => {
    if (isExporting.value) return false;
    isExporting.value = true;
    try {
      return await downloads.start(request);
    } finally {
      isExporting.value = false;
    }
  };

  return { exportDisabledReason, isExporting, startExcelExport };
};
export default useExcelExport;
