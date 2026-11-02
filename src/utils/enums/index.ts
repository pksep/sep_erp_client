import { ActionEntityTypes } from '@pksep/zod-shared';

export enum MonthEnum {
  january = 'january',
  february = 'february',
  march = 'march',
  april = 'april',
  may = 'may',
  june = 'june',
  july = 'july',
  august = 'august',
  september = 'september',
  october = 'october',
  november = 'november',
  december = 'december'
}

export enum RecourcesEntityEnum {
  material = ActionEntityTypes.material,
  instrument = ActionEntityTypes.instrument,
  equipment = ActionEntityTypes.equipment,
  inventary = ActionEntityTypes.inventary
}

export enum OnlineBoardEnum {
  onlineBoard = 'onlineBoard',
  onlineBoardProduction = 'onlineBoardProduction',
  onlineBoardProductionMO = 'onlineBoardProductionMO'
}

export enum ProductTypeEnum {
  product = 'ИЗД',
  cbed = 'СБ',
  detal = 'Д',
  material = 'М'
}

export enum ItemTypeEnum {
  material = 'Материал',
  instrument = 'Инструмент',
  equipment = 'Оборудование',
  inventary = 'Техника'
}

export enum DateAlertMessage {
  workStartReadinessDelay = 'Есть просрочка готовности начала работ',
  latePlaned = 'Расчётная дата изготовления позже даты требуемой готовности',
  latePrepare = 'Расчетная дата изготовления позже чем дата требуемой готовности',
  lateNextOperation = 'Расчётная дата изготовления позже даты начала следующей операции',
  earlyPrevOperation = 'Расчётная дата изготовления раньше даты начала предыдущей операции',
  notExistMainTime = 'В операции отсутствует основное время',
  overlappingPreviousOperation = 'Начало работ по операции раньше расчётной готовности предыдущей операции',
  earlyStartTimeOperation = 'Любая из операций актуального ПЗ началом работ залазит на предыдущую операцию',
  earlyStartTime = 'Начало работ раньше текущей даты и времени'
}

export enum WorkStartCalcTypeLabelEnum {
  automatic = 'Автоматически',
  byStockOrderDate = 'По дате заказа на склад',
  byDeficitChildren = 'По дефициту дочерних изделий',
  prevOperationReadinessDate = 'По дате готовности предыдущей операции',
  nextOperationWorkStart = 'По началу работ следующей операции'
}

export enum ModeInteractionEnum {
  create = 'create',
  edit = 'edit'
}
