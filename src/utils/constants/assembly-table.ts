/**
 * Столбцы основной таблицы сборки в порядке показа в блоке выбора.
 */
export const assemblyTableHeaderItems = [
  { label: 'number' },
  { label: 'image' },
  { label: 'type' },
  { label: 'designation' },
  { label: 'name' },
  { label: 'startTime' },
  { label: 'workStartReadinessDelay' },
  { label: 'calculatedStartTimeDelay' },
  { label: 'calculateNeedsTime' },
  { label: 'calculatedCreateTime' },
  { label: 'productionDelay' },
  { label: 'ordered' },
  { label: 'readinessToComplectation' },
  {
    label: 'completionToBuild',
    selectionTranslationKey: 'completionToBuildTooltip'
  },
  { label: 'timeComplete' }
] as const;
