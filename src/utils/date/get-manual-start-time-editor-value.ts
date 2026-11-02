/** Выбирает начальную дату редактора, сохраняя текущее начало без даты строки выше. */
export const getManualStartTimeEditorValue = (
  startTime: Date | string | null | undefined,
  isManualStartTime: boolean,
  previousCalculatedTime?: Date | string | null
): Date | string | null => {
  // Подстановка нужна только для уже заданного вручную начала из «Остальных».
  if (
    isManualStartTime &&
    previousCalculatedTime &&
    Number.isFinite(new Date(previousCalculatedTime).getTime())
  ) {
    return previousCalculatedTime;
  }

  // Первая строка и отсутствующая либо некорректная дата сохраняют прежний сценарий.
  return startTime || null;
};
