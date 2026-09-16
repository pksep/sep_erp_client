import type {
  CreateExcelExportDtoZodType,
  ExcelExportColumnDefinition
} from '@pksep/zod-shared';

export interface TableExcelExportControlProps {
  columnDefinitions: Readonly<Record<string, ExcelExportColumnDefinition>>;
  createRequest: (columns: string[]) => CreateExcelExportDtoZodType;
  dataTestid?: string;
  buttonLabel?: string;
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
