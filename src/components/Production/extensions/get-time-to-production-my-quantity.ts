import { ModelOperation } from '@pksep/zod-shared';

export const getTimeToProductionMyQuantity = (
  operations: ModelOperation[] | undefined,
  myQuantity: number
): number => {
  if (!operations?.length) return 0;

  return operations.reduce((sum, operation) => {
    const preTime = Number(operation.preTime || 0);
    const helperTime = Number(operation.helperTime || 0);
    const mainTime = Number(operation.mainTime || 0);

    return sum + preTime + (helperTime + mainTime) * myQuantity;
  }, 0);
};
