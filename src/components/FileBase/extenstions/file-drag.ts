export const FILE_CARD_DRAG_TYPE = 'application/x-sep-document-id';
export const FOLDER_CARD_DRAG_TYPE = 'application/x-sep-folder-id';

/** Читает только ID карточки ERP, исключая файлы с компьютера и чужие drag payload. */
export const readFileDragId = (
  dataTransfer: DataTransfer | null,
  dragType = FILE_CARD_DRAG_TYPE
): number | null => {
  if (!dataTransfer?.types.includes(dragType)) return null;

  const value = dataTransfer.getData(dragType);
  const id = Number(value);

  // Строгая проверка не превращает произвольный текст, дробь или 0 в ID файла.
  return /^[1-9]\d*$/.test(value) && Number.isSafeInteger(id) ? id : null;
};

/** Проверяет ID папки тем же способом, что и ID файла, с отдельным типом payload. */
export const readFolderDragId = (
  dataTransfer: DataTransfer | null
): number | null => readFileDragId(dataTransfer, FOLDER_CARD_DRAG_TYPE);
