import {
  comparisonTimestamp,
  dateToTimestampFormat,
  dateToFormat
} from './index';

/**
 * 
 * @param {*} tp 
 * @param {*} operation_id 
 * @param {*} type 
 * @returns {
      before: beforeOperation,
      after: afterOperation,
      current: currentOperation
    } || {name: '', full_name: ''}
 */

export function afterAndBeforeOperation(tp, operation_id, type = 'all') {
  if (!tp.operations || !tp.operations.length) return false;

  tp.operations = tp.operations.sort((a, b) => a.idx - b.idx);

  let beforeOperation = null;
  let afterOperation = null;
  let currentOperation = null;

  for (let ix in tp.operations) {
    ix = Number(ix);
    if (tp.operations[ix].id == operation_id) {
      // current
      currentOperation = tp.operations[ix];
      // before
      if (tp.operations[ix - 1]) beforeOperation = tp.operations[ix - 1];
      else beforeOperation = { name: '', full_name: 'Нет' };
      // after
      if (tp.operations[ix + 1]) afterOperation = tp.operations[ix + 1];
      else afterOperation = { name: '', full_name: 'Нет' };

      break;
    }
  }

  if (type == 'before') return beforeOperation;
  else if (type == 'after') return afterOperation;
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
    if (tech_proc.operations[inx].id == operation_id) index = inx;
  }

  if (return_is == 'index') return index;

  if (return_is == 'pug') {
    const pug_true = '<p class="success_operation">Готово</p>';
    const pug_false = '<p class="work_operation">В процессе</p>';

    for (const inx in tech_proc.operations) {
      if (tech_proc.operations[inx].id == curr_id) {
        if (index > inx) return pug_true;
        else return pug_false;
      }
    }
  }
}

export class OperationTime {
  constructor(operation, quantity = 1) {
    if (!operation)
      return {
        count: 0,
        preTime: 0,
        mainTime: 0,
        helperTime: 0
      };

    this.preTime = Number(operation.preTime);
    this.mainTime = Number(operation.mainTime);
    this.helperTime = Number(operation.helperTime);
    this.quantity = quantity;

    return {
      count: Number(this.timeKolvo()),
      preTime: this.preTime,
      mainTime: this.mainTime,
      helperTime: this.helperTime
    };
  }

  static preTime;
  static mainTime;
  static helperTime;
  static quantity;

  timeKolvo() {
    return this.preTime + (this.mainTime + this.helperTime) * this.quantity;
  }
}

export function worksHors(operation, kolvo_all = 1) {
  const ot = new OperationTime(operation, kolvo_all);
  return ot.count;
}

export function workingForMarks(operation, marks) {
  if (!marks || marks.length == 0) return 0;
  let count = 0;
  for (const mark of marks) {
    count = count + worksHors(operation, mark.kol);
  }

  return count;
}

export function returnKolvoBefore(oper) {
  const create = this.returnKolvoCreate(oper);
  return this.$props.izdeles.kolvo_shipments - create < 0
    ? 0
    : this.$props.izdeles.kolvo_shipments - create;
}
/**
 *
 * @param {*} oper
 * @returns number
 */
export function returnKolvoCreate(oper, brakConsider = true) {
  if (!oper.marks || !oper.marks.length) return 0;

  let kol = 0;
  // if brak == true consider all elements else - sort
  const sortMarks = brakConsider
    ? oper.marks
    : oper.marks.filter(el => el.brak == false);
  for (const mark of sortMarks) {
    kol += mark.kol;
  }
  return kol;
}

/**
 * Возвращаем дату готовности или номер заказа
 * @param [{Shipments}] shipments
 * @param 1 znach_return -
 * @returns '12.13.2013'
 */
export function returnShipmentsDate(
  shipments,
  znach_return = 1,
  comparis = '<'
) {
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
export function precentWorksAsOperation(work, brak = true) {
  const tp =
    work.tech_process ||
    work['product']?.techProcesses ||
    work['cbed']?.techProcesses ||
    work['detal']?.techProcesses;

  if (!tp?.operations?.length) return '0%';

  let kolComplit = 0;
  for (const item of tp.operations) {
    if (!item?.marks.length) continue;
    kolComplit += returnKolvoCreate(item, brak);
  }

  const kolDetalForOpetaion = tp.operations.length * work.kolvo_shipments;
  const precent =
    kolDetalForOpetaion == 0
      ? (kolComplit * 100).toFixed(0)
      : ((kolComplit * 100) / kolDetalForOpetaion).toFixed(0);

  const workPrecent = getPrecentNumber(work);
  const result = workPrecent > precent ? workPrecent : precent;
  return `${result}%`;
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
) {
  if (!work[folder] || !work[full_folder]) return 0;
  const precent = (Number(work[folder]) * 100) / work[full_folder];
  return precent.toFixed(0);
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

export function returnStatus(status, precent = '0') {
  if (!status) return 'work_operation';
  if (
    status == statusWorkings[1] ||
    status == statusWorkings[4] ||
    precent == '100%'
  )
    return 'success_operation';
  if (status == statusWorkings[0]) return 'work_operation';
  return 'delete_operation';
}
