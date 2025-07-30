import {
  type ModelOperation,
  timeComplitedForOperations
} from '@sep-erp-server/zod-shared';

export const getTimeToPoduction = (
  operations: ModelOperation[] | undefined
): [number, number] => {
  const timeToProduction = operations?.length
    ? timeComplitedForOperations(operations)
    : 0;

  const hourTime = Number((timeToProduction / 60).toFixed(2));

  return [timeToProduction, hourTime];
};

export const useTimeOperations = ({
  operations,
  ordered
}: {
  operations: ModelOperation[] | undefined;
  ordered: number;
}): string => {
  const [minutsTime, hoursTime] = getTimeToPoduction(operations);

  const labelMinutsTime = minutsTime * ordered;
  const labelHoursTime = Number((hoursTime * ordered).toFixed(2));

  return `${labelHoursTime}/${labelMinutsTime}`;
};
