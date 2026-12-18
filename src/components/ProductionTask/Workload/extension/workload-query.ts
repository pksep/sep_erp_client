import type { LocationQuery } from 'vue-router';

/** Определяет, содержит ли адрес параметры блока загрузки. */
export const hasWorkloadQuery = (query: LocationQuery): boolean =>
  [
    'workloadType',
    'workloadSubdivision',
    'workloadOperation',
    'workloadFrom',
    'workloadTo',
    'workloadSearch'
  ].some(key => key in query);
