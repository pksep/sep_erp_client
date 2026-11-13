export const FILE_CARD_DRAG_TYPE = 'application/x-sep-document-id';

/** Читает только ID карточки ERP, исключая файлы с компьютера и чужие drag payload. */
export const readFileDragId = (
  dataTransfer: DataTransfer | null
): number | null => {
  if (!dataTransfer?.types.includes(FILE_CARD_DRAG_TYPE)) return null;

  const value = dataTransfer.getData(FILE_CARD_DRAG_TYPE);
  const id = Number(value);

  // Строгая проверка не превращает произвольный текст, дробь или 0 в ID файла.
  return /^[1-9]\d*$/.test(value) && Number.isSafeInteger(id) ? id : null;
};
