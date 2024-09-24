import {
  comparisonTimestamp,
  dateToTimestampFormat,
  dateToFormat
} from '@/utils/index';
import { statusWorkingsEnum } from '@/utils/interfaces/interfaces';
import { moreMinusNum } from './methods';

/**
 * 
 * @param {*} tp 
 * @param {*} operation_id 
 * @param {*} type 
 * @returns 
 * {
      before: beforeOperation,
      after: afterOperation,
      current: currentOperation
    } || {name: '', full_name: ''}
 */

export function afterAndBeforeOperation(tp, operation_id, type = 'all') {
  if (!tp?.operations?.length) return false;

  tp.operations = tp.operations.sort((a, b) => a.idx - b.idx);

  let beforeOperation = null;
  let afterOperation = null;
  let currentOperation = null;

  for (const ix in tp.operations) {
    const index = Number(ix);
    if (tp.operations[index].id == operation_id) {
      // current
      currentOperation = tp.operations[index];
      // before
      if (tp.operations[index - 1]) beforeOperation = tp.operations[index - 1];
      else beforeOperation = { name: '', full_name: 'Нет' };
      // after
      if (tp.operations[index + 1]) afterOperation = tp.operations[index + 1];
      else afterOperation = { name: '', full_name: 'Нет' };

      break;
    }
  }

  if (type === 'before') return beforeOperation;
  else if (type === 'after') return afterOperation;
  else
    return {
      before: beforeOperation,
      after: afterOperation,
      current: currentOperation
    };
}

export async function getStatus(
  tech_proc,
  operation_id,
  curr_id = 1,
  return_is = 'index'
) {
  if (!tech_proc.operations.length) return false;

  let index = 0;
  for (const inx in tech_proc.operations) {
    if (tech_proc.operations[inx].id == operation_id) index = Number(inx);
  }

  if (return_is == 'index') return index;

  if (return_is == 'pug') {
    const pug_true = '<p class="success_operation">Готово</p>';
    const pug_false = '<p class="work_operation">В процессе</p>';

    for (const inx in tech_proc.operations) {
      if (tech_proc.operations[inx].id == curr_id) {
        if (index > Number(inx)) return pug_true;
        else return pug_false;
      }
    }
  }
}

export class OperationTime {
  preTime: number;
  mainTime: number;
  helperTime: number;
  count: number;

  constructor(
    operation: { preTime: number; mainTime: number; helperTime: number } | null,
    count: number = 1
  ) {
    if (!operation) {
      this.preTime = 0;
      this.mainTime = 0;
      this.helperTime = 0;
      this.count = 0;
    } else {
      this.preTime = Number(operation.preTime);
      this.mainTime = Number(operation.mainTime);
      this.helperTime = Number(operation.helperTime);
      this.count = this.timeKolvo(
        this.preTime,
        this.mainTime,
        this.helperTime,
        count
      );
    }
  }

  private timeKolvo(preTime, mainTime, helperTime, count): number {
    return preTime + (mainTime + helperTime) * count;
  }
}

export function worksHors(operation, kolvo_all = 1): number {
  const ot = new OperationTime(operation, kolvo_all);
  return ot.count;
}

export function workingForMarks(operation, marks: any[]): number {
  if (!marks || marks.length == 0) return 0;
  let count = 0;
  for (const mark of marks) {
    count = count + worksHors(operation, mark.kol);
  }

  return count;
}

/**
 * Возвращает актуальное количество сделанных отметок по операции
 * @param {*} oper
 * @returns number
 */
export function returnKolvoCreate(oper: any, brakConsider = true): number {
  if (!oper?.marks?.length) return 0;

  return oper.marks.reduce((kol: number, mark: any) => {
    return (
      kol +
      (brakConsider && mark.brak
        ? 0
        : moreMinusNum(mark.kol - mark.quantity_shipped))
    );
  }, 0);
}

/**
 * Возвращаем дату готовности или номер заказа
 * @param [{Shipments}] shipments
 * @param 1 znach_return -
 * @returns '12.13.2013'
 */
export function returnShipmentsDate(
  shipments: any[],
  znach_return = 1,
  comparis = '<'
): string {
  if (!shipments || !shipments?.length) return '-';
  let end_date = '-';

  const sorted_shipments = [];
  for (const item of shipments) {
    if (item.ban || item.status === 'Отгружено' || item.status === 'Удалено')
      continue;
    sorted_shipments.push(item);
  }

  if (!sorted_shipments.length) return '-';

  end_date =
    znach_return == 2
      ? sorted_shipments[0]?.number_order
      : dateToFormat(sorted_shipments[0]?.date_shipments);

  for (const ship1 of sorted_shipments) {
    for (const ship2 of sorted_shipments) {
      if (
        comparisonTimestamp(
          dateToTimestampFormat(ship1.date_shipments),
          dateToTimestampFormat(ship2.date_shipments),
          comparis
        )
      )
        end_date =
          znach_return == 1
            ? dateToFormat(ship1.date_shipments)
            : ship1.number_order;
    }
  }
  return end_date;
}

/**
 *
 * @param {*} work - metall || ass
 * @returns
 */
export function getPrecentNumber(
  work,
  folder = 'kolvo_create',
  full_folder = 'kolvo_shipments'
): number {
  if (!work[folder] || !work[full_folder]) return 0;
  const precent = (Number(work[folder]) * 100) / work[full_folder];
  return Number(precent.toFixed(0));
}

export function createOperationFromMarks(work, brak = true) {
  const tp = work.tech_process;
  if (!tp || !tp.operations || !tp.operations.length) return 0;
  let kolComplit = 0;
  let notFound = false;
  for (const item of tp.operations) {
    if (!item?.marks.length) {
      if (!item?.marks.length) notFound = true;
      continue;
    }
    item.createKol = returnKolvoCreate(item, brak);
    if (kolComplit < item.createKol) kolComplit = item.createKol;
  }

  work.kolComplitOperation = 0;
  if (notFound) return 0;
  work.kolComplitOperation = kolComplit;
  return kolComplit;
}

export const statusWorkings = [
  'В процессе',
  'Готово',
  'В архиве',
  'Просрочено',
  'Проведено'
];

export function returnStatus(status: statusWorkingsEnum, precent = 0): string {
  if (!status) return 'work_operation';

  const successStatus =
    status == statusWorkingsEnum.ready || status == statusWorkingsEnum.done;
  if (successStatus && precent >= 100) return 'success_operation';
  if (status == statusWorkingsEnum.process || precent < 100)
    return 'work_operation';
  return 'delete_operation';
}

/**
 *
 * @param operation
 * @param productionOperation
 * @returns
 */
export const leftToDoByMarks = (
  operation: any,
  productionOperation: any
): number => {
  const { kolvo_shipments, kolvo_create } = productionOperation;
  const create = returnKolvoCreate(operation, false);
  const actualShipments = moreMinusNum(kolvo_shipments - kolvo_create);
  return moreMinusNum(actualShipments - create);
};

/**
 * Процент готовности, рассчитывается соотношения заказанного кол-ва
 * и кол-ва отметок об выполнении во всех операциях
 * @param {*} work - metall || ass
 * @returns
 */
export const precentWorksAsOperation = (
  work: any,
  brak = false
): string | number => {
  const tp =
    work?.detal?.techProcesses ||
    work?.cbed?.techProcesses ||
    work?.entity?.techProcesses ||
    work?.product?.techProcesses;
  if (!tp?.operations?.length) return 0;

  let kolComplit = 0;
  for (const item of tp.operations) {
    if (!item.marks?.length) continue;
    kolComplit += returnKolvoCreate(item, brak);
  }

  const quantityNeedByOpetaion =
    tp.operations.length *
    moreMinusNum(work.kolvo_shipments - work.kolvo_create);
  const precent = ((kolComplit * 100) / quantityNeedByOpetaion).toFixed(0);

  work.kolComplitOperation = kolComplit;
  return precent;
};
