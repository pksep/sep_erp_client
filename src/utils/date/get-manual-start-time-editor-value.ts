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

/** Переводит отрицательную просрочку в положительные часы, округлённые вверх до тысячных. */
export const getManualStartTimeAdditionalHours = (
  delay: number | null | undefined
): number | undefined => {
  // Нулевой запас и отсутствие серверной просрочки не раскрывают поле прибавки.
  if (typeof delay !== 'number' || !Number.isFinite(delay) || delay >= 0)
    return undefined;

  // Убираем погрешность двоичного представления уже точных тысячных часа.
  const thousandths = Number(((Math.abs(delay) / 60) * 1000).toPrecision(15));

  return Math.ceil(thousandths) / 1000;
};
