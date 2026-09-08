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
  { label: 'startTimeDelay' },
  { label: 'calculatedStartTimeDelay' },
  { label: 'productionDelay' },
  { label: 'complectataionReadiness' },
  { label: 'readinessToComplectation' },
  {
    label: 'completionToBuild',
    selectionTranslationKey: 'completionToBuildTooltip'
  },
  { label: 'timeComplete' }
] as const;
