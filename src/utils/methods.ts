import { dateToFormat, toFormatString } from '@/utils';
import { getFirstUnits } from '@/utils/edizm';
import {
  IPosToDeliveries,
  typeCategoryEnum
} from '@/utils/interfaces/interfaces';
import { returnShipmentsDate } from '@/utils/operation';
import { useBuyerStore } from '@/stores/buyer';

/**
 * Удаляет выделенный класс у переданного объекта и возвращает для нового
 * @param {*} e_last
 * @param {*} e_now
 * @param {*} classs
 * @returns
 */
function eSelectSpan(
  e_last: HTMLElement | null,
  e_now: HTMLElement | null,
  classs = 'td-row-all'
) {
  if (e_last && e_last?.classList) e_last.classList.remove(classs);
  e_last = e_now;
  if (e_last && e_last?.classList) e_last.classList.add(classs);

  return e_last;
}

/**
 * Получает объект с заказом со склада и заказом покупателя
 * и возвращает ближайшую планируемую дату отгрузки
 */
function compareShipmentWorkingDate(obj) {
  if (!obj) return '-';
  const shipmentDateShipment = obj.shipment?.date_shipments;
  const workingDateShipment = obj.working?.date_shipments;
  if (!shipmentDateShipment && !workingDateShipment) return '-';
  if (!shipmentDateShipment) return dateToFormat(workingDateShipment);
  if (!workingDateShipment) return dateToFormat(shipmentDateShipment);

  return new Date(shipmentDateShipment).getTime() <
    new Date(workingDateShipment).getTime()
    ? dateToFormat(shipmentDateShipment)
    : dateToFormat(workingDateShipment);
}

/**
 * Функция проверяет, является ли введенное обозначение исключением
 */
function isThisExclusionDesignation(designation, isProduct = false) {
  const exclusions = ['-', '', '?'];
  const productExclusions = ['покупной', 'опция', 'ремонт'];

  const actualExclusions = isProduct
    ? [...exclusions, ...productExclusions]
    : exclusions;

  return actualExclusions.includes(designation.toLowerCase());
}

/**
 * Возвращает видоизмененный объект с позицией на заказ или приход
 * @param {*} position
 * @param {*} position_list
 * @returns
 */
function posToDeliveries(
  position,
  position_list: any[]
): IPosToDeliveries | null {
  if (!position) return null;

  // Проверка на дублеэ
  for (const item of position_list) {
    if (item.id == position.id && item.type == position.type) return null;
  }

  try {
    const units_type = getFirstUnits(position);
    const units_measurement = position?.units_measurement
      ? position.units_measurement.filter(el => el.used)
      : [{ units_type, used: true }];

    return {
      id: position.id,
      designation: '',
      name: position.name,
      type: position.type ? position.type : 'mat',
      units_type,
      kol: position.shipments_kolvo ? position.shipments_kolvo : 1,
      sum: 0,
      description: '',
      units_measurement: units_measurement // Не сохраняется в БД
    };
  } catch (e) {
    console.error(e, 'Err!');
  }
}

// Возвращаем массив с типом Позиции
function returnTypePosition(type: typeCategoryEnum): string[] {
  const arr_type = [
    ['Материал', 'Мат'],
    ['Инструмент', 'Инстр.'],
    ['Оборудование', 'Об.'],
    ['Инвентарь', 'Инв.']
  ];

  if (!type) return arr_type[0];

  switch (type) {
    case typeCategoryEnum.mat:
      return arr_type[0];
    case typeCategoryEnum.tools:
      return arr_type[1];
    case typeCategoryEnum.eq:
      return arr_type[2];
    case typeCategoryEnum.inventary:
      return arr_type[3];
    default:
      return arr_type[0];
  }
}

function sliceName(str: string, len = 22): string {
  if (!str) return '-';
  if (str.length > len) {
    str = str.slice(0, 32);
    str += '...';
  }
  return str;
}

function getBuyerFilter(_id: number): string {
  if (!_id) return 'На Склад';
  const buyerStore = useBuyerStore();

  const buyer = buyerStore.allBuyer.filter(el => el.id == _id);
  if (buyer && buyer.length) return buyer[0].name;
  return 'На Склад';
}
/**
 * Возвращаем 0 или больше нуля
 * @param {*} num
 * @returns
 */
function moreMinusNum(num): number {
  const result = num < 0 ? 0 : num;
  return Number(result);
}
/**
 * Возвращаем 0 или меньше нуля
 * @param {*} num
 * @returns
 */
function lessPlusNum(num): number {
  const result = num > 0 ? 0 : num;
  return Number(result);
}

function sortDateShipmentsWorkings(arr: any[], type = 'detal'): any[] {
  const noShipmentsData = arr.filter(
    el => returnShipmentsDate(el[type]?.shipments) == '-'
  );
  const shipmentsData = arr.filter(
    el => returnShipmentsDate(el[type]?.shipments) != '-'
  );

  let sort = shipmentsData.sort((a, b) => {
    const aa = returnShipmentsDate(a[type]?.shipments);
    const bb = returnShipmentsDate(b[type]?.shipments);
    return (
      new Date(toFormatString(aa)).getTime() -
      new Date(toFormatString(bb)).getTime()
    );
  });

  sort = sort.concat(noShipmentsData);

  return sort;
}

function sortDateShipments(arr: any[]): any[] {
  const noShipmentsData = arr.filter(
    el => returnShipmentsDate(el?.shipments) == '-'
  );
  const shipmentsData = arr.filter(
    el => returnShipmentsDate(el?.shipments) != '-'
  );

  let sort = shipmentsData.sort((a, b) => {
    const aa = returnShipmentsDate(a?.shipments);
    const bb = returnShipmentsDate(b?.shipments);
    return (
      new Date(toFormatString(aa)).getTime() -
      new Date(toFormatString(bb)).getTime()
    );
  });

  sort = sort.concat(noShipmentsData);

  return sort;
}

/**
 * Дефицит расчитывается как
 * Кол-во на складе - (минимальный остаток + заказанное кол-во + дефицит по заказам склада)
 * @param {*} izd
 * @param {*} kol
 * @returns
 */
function returnDificit(izd, kol: number): number {
  return lessPlusNum(kol - (izd.min_remaining + (izd.deficit_by_sclad || 0)));
}

/**
 * Рекурсивно клонирует объект или массив
 * @param object
 * @returns
 */
export function copyObject(object): any {
  const len = Object.keys(object).length;
  let newObject;

  if (len > 1000) {
    // Обработка очень большого объекта
    const chankObject = {};
    const chankArray = [];
    for (const key in object) {
      const arrayStrings = JSON.stringify(object[key]);
      if (Array.isArray(object)) chankArray.push(JSON.parse(arrayStrings));
      else chankObject[key] = JSON.parse(arrayStrings);
    }
    newObject = Array.isArray(object) ? chankArray : chankObject;
  } else newObject = JSON.parse(JSON.stringify(object));

  return newObject;
}

/**
 * Процент готовности, рассчитывается соотношения заказанного кол-ва
 * и кол-ва отметок об выполнении во всех операциях
 * @param {*} work - metall || ass
 * @returns
 */
function precentWorksAsOperation(work: any, brak = false): string | number {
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
}

function openInNewTab(url: string): void {
  window.open(url, '_blank');
}

/**
 * Возвращаем кол-во выполнненых отметок
 * @param {*} oper
 * @returns number
 */
function returnKolvoCreate(oper: any, brak = true) {
  if (!oper?.marks?.length) return 0;
  // Брак не берем в учетwork
  const sortMarks = oper.marks.filter(el => el.brak == brak || el.ban);

  let kol = 0;
  for (const mark of sortMarks) {
    kol += moreMinusNum(mark.kol - mark.quantity_shipped);
  }
  return kol;
}

const computedClass = (obj): string => {
  return (
    Object.entries(obj)
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      .filter(([key, value]) => value)
      .map(([key]) => key)
      .join(' ')
  );
};

export {
  precentWorksAsOperation,
  eSelectSpan,
  posToDeliveries,
  returnTypePosition,
  sliceName,
  getBuyerFilter,
  moreMinusNum,
  lessPlusNum,
  sortDateShipmentsWorkings,
  returnDificit,
  sortDateShipments,
  computedClass,
  isThisExclusionDesignation,
  openInNewTab,
  compareShipmentWorkingDate
};
