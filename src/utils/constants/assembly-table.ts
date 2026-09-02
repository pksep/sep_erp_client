/**
 * Столбцы основной таблицы сборки в порядке показа в блоке выбора.
 */
export const assemblyTableHeaderItems = [
  { label: 'number' },
  { label: 'image' },
  { label: 'type' },
  { label: 'designation' },
  { label: 'name' },
  { label: 'ordered' },
  { label: 'startTime' },
  { label: 'calculateNeedsTime' },
  { label: 'calculatedCreateTime' },
  { label: 'complectataionReadiness' },
  { label: 'startTimeDelay' },
  { label: 'productionDelay' },
  { label: 'readinessToComplectation' },
  {
    label: 'completionToBuild',
    labelTooltip: 'completionToBuildTooltip'
  },
  { label: 'timeComplete' }
] as const;
