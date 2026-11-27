import type {
  CreateExcelExportDtoZodType,
  ExcelExportColumnDefinition
} from '@pksep/zod-shared';

interface TableColumnSelectionControlOptions {
  /** Постоянный ключ таблицы и действия, независимый от фильтров и номера записи. */
  selectionKey: string;
  columnDefinitions: Readonly<Record<string, ExcelExportColumnDefinition>>;
  /** Подпись подтверждения; по умолчанию сохраняется штатное «Экспортировать». */
  submitLabel?: string;
  buttonIcon?: string;
  dataTestid?: string;
  buttonLabel?: string;
  /** На страницах Excel использует заливку; в модальных окнах и для печати — рамку. */
  buttonType?: 'primary' | 'outline';
  /** Размер кнопки запуска под таблицей или в штатной панели модального окна. */
  buttonSize?: 'small' | 'medium';
  disabled?: boolean;
  disabledReason?: string;
  sidePanel?: boolean;
  /** Штатное правое модальное окно поверх страницы, без сужения основной таблицы. */
  rightModal?: boolean;
  /** Ближайший внешний контейнер: панель становится его отдельным ребёнком на всю высоту. */
  sidePanelContainer?: string;
  /** Верх панели; селектор может включать несколько расположенных выше фильтров. */
  sidePanelTarget?: string;
}

/** Действие обязательно: либо прежняя очередь Excel, либо локальная печать, но не оба пути. */
export type TableExcelExportControlProps = TableColumnSelectionControlOptions &
  (
    | {
        createRequest: (columns: string[]) => CreateExcelExportDtoZodType;
        submitSelection?: never;
      }
    | {
        createRequest?: never;
        submitSelection: (columns: string[]) => boolean | Promise<boolean>;
      }
  );
