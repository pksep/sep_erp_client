const { IzdType, StockOrderType } = require('@pksep/zod-shared');
const isProduct = process.env.EXCEL_EXPORT_TASK_PRODUCT === '1';

// Сборка/изделие не имеют собственной заготовки; деталь ниже задаётся отдельно.
const operation = {
  id: 7,
  name: 26,
  fullName: 'Сборочная',
  full_name: 'Сборочная',
  idx: 0,
  preTime: 5,
  mainTime: 2,
  helperTime: 1,
  countCreated: 2,
  calculateNeedsTime: '2026-09-09T08:15:00Z',
  marks: [
    {
      id: 1,
      date_build: '2026-09-08T08:15:00Z',
      execution_time: 1.5,
      kol: 2,
      ban: false
    }
  ]
};
const entity = {
  id: 9,
  name: isProduct
    ? 'КИ ГЕРМЕС 14.05.2026 089.01-00СБ Опорный мост с регулируемый кареткой (ОМ15Р) ОМ20Р'
    : 'ERP398 — проверка заполненной строки',
  designation: 'А-9',
  avaPath: null,
  ava_path: null
};
const taskPosition = {
  productionTaskId: 11,
  productionItemId: 9,
  productionEntityId: 9,
  productionTaskCreatedAt: '2026-09-08T08:15:00Z',
  productionTaskDueData: '2026-09-10T08:15:00Z',
  productionTaskDescription: 'Комментарий задания',
  entityType: isProduct ? IzdType.product : IzdType.cbed,
  entity,
  mainEntity: entity,
  mainOperation: operation,
  currentOperation: operation,
  techProcess: { operations: [operation] },
  techProcesses: { operations: [operation] },
  operationPosType: StockOrderType.ass,
  operationPosId: 7,
  operationPostionsId: 7,
  responsibleUser: { id: 7, login: 'Исполнитель' },
  mainEquipment: { id: 25, name: 'Станок' },
  myQuantity: 4,
  orderedByCurrentTask: 4,
  remainingByProductionTask: 1,
  timeToPrepare: 17,
  metalloworkingTime: 60,
  assembleTime: 120,
  planReadyTime: '2026-09-09T08:15:00Z',
  calculatedCreateTime: '2026-09-10T08:15:00Z',
  startTime: '2026-09-08T08:15:00Z',
  entityCalculatedCreateTime: '2026-09-10T08:15:00Z',
  deltaTime: -120,
  workStartReadinessDelay: -90,
  equipmentIds: []
};
const workpiece = {
  id: 21,
  name: 'Сталь',
  characteristics: {
    length: { used: true, znach: 120 },
    width: { used: false, znach: 9 }
  }
};
const metalTaskPosition = {
  ...taskPosition,
  entityType: IzdType.detal,
  operationPosType: StockOrderType.metall,
  entity: { ...entity, mat_za_obj: workpiece },
  mainEntity: { ...entity, material: workpiece }
};

module.exports = { taskPosition, metalTaskPosition };
