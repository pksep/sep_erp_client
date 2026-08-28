import { ModelOperation, timeComplitedForOperations } from '@pksep/zod-shared';

/**
 * Возвращает время изготовления количества сущностей по общей формуле операций.
 * @param operations - Операции технологического процесса сущности.
 * @param myQuantity - Количество изготавливаемых сущностей.
 * @returns Время изготовления в минутах.
 */
export const getTimeToProductionMyQuantity = (
  operations: ModelOperation[] | undefined,
  myQuantity: number
): number => {
  // Для сущности без операций время изготовления отсутствует.
  if (!operations?.length) return 0;

  // Делегируем расчёт единой функции программы с общим правилом округления.
  return timeComplitedForOperations(operations, myQuantity);
};
