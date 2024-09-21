import { v4 } from 'uuid';
import { useNotificationsStore } from '@/stores/notifications';
import { IDateIncrementHors } from '@/utils/interfaces/interfaces';

const FORMAT_IMG = [
  'bmp',
  'gif',
  'jpg',
  'png',
  'pds',
  'tif',
  'odg',
  'jpeg',
  'eps',
  'pict',
  'pcx',
  'ico',
  'webp'
];
const FORMAT_MOVI = ['mp4', 'webm', 'ogv'];

/**
 * Обычную дату преобразует к читаемому виду
 * @param {*} DAT
 * @returns {date: '29.11.2022', time: '16:39:16'}
 */
const getReversDate = (DAT): { date: string; time: string } => {
  if (!DAT) return { date: '-', time: '-' };

  const date = DAT.split('T')[0]
    .replaceAll('-', '.')
    .split('.')
    .reverse()
    .join('.');
  const time = DAT.split('T')[1].split('.')[0];
  return { date, time };
};
const isImage = (path: string): boolean => {
  if (!path) return false;
  const imageExtensions = /\.(jpg|jpeg|png|gif|bmp|svg)$/i;
  return imageExtensions.test(path);
};
const showMessage = (
  title: string,
  message: string,
  type = 'i',
  id = v4()
): void => {
  const notificationStore = useNotificationsStore();

  if (message) {
    let messageType;
    switch (type) {
      case 'w':
        messageType = 'Предупреждение';
        break;
      case 'e':
        messageType = 'Ошибка';
        break;
      case 's':
        messageType = 'Успешно';
        break;
      case 'i':
      default:
        messageType = 'Уведомление';
        break;
    }

    notificationStore.addUserActionNotified({
      title: title || messageType,
      message,
      type,
      id
    });
  }
};

/**
 * Проверяет тип контента и формирует ссылку на предпросмотр
 * @param {*} input
 * @param {*} cb
 * @param {*} checkTypes
 * @returns
 */
const photoPreloadUrl = (input, cb, checkTypes = false) => {
  if (!input || !input.name) return 0;

  let typeFile = input.name
    .split('.')
    [input.name.split('.').length - 1].toLowerCase();
  if (typeFile.indexOf('_archive_v', 1) != -1)
    typeFile = typeFile.split('_archive_v')[0];

  let type;
  for (const imgType of FORMAT_IMG) {
    if (typeFile == imgType) type = 'img';
  }
  for (const movi of FORMAT_MOVI) {
    if (movi == typeFile) type = 'movi';
  }

  if (type != 'img' && type != 'movi')
    return cb({ type: 'doc', typename: typeFile });

  if (type == 'img' && checkTypes)
    return cb({ type: 'img', typename: typeFile });
  if (type == 'movi' && checkTypes) return cb({ type, typename: typeFile });
  if (type == 'movi') return cb({ type, typename: typeFile });

  const reader = new FileReader();
  reader.onload = function (e) {
    if (e && e.target && e.target.result)
      return cb({ type, url: e.target.result });
  };
  reader.readAsDataURL(input);
};

const addNull = str => (str.length <= 1 ? '0' + str : str);

/**
 * приводит дату к формату '22.05.2024'
 * @param date
 * @returns
 */
const dateToFormat = (date: string | Date): string =>
  new Date(date).toLocaleString('ru-RU').split(',')[0];

/**
 * функция приводит дату к формату timestamp
 * @param  date = '22.05.2024'
 * @param isStartDay - нужно ли получать дату от 12 часов дня
 * @returns 2024-05-22 00:00:00.000+03'
 */
const dateToTimestampFormat = (date, isStartDay = true) => {
  if (date.length === 10) {
    const formattedDate = date.split('.').reverse().join('-');
    return `${formattedDate} ${isStartDay ? '12' : '01'}:00:00.000+03`;
  } else {
    const parsedDate = new Date(date);
    if (!isStartDay) {
      parsedDate.setHours(6, 0, 0, 0);
    }
    return parsedDate.toISOString().replace('T', ' ').replace('Z', '+03');
  }
};

/**
 * Приводим дату к формату
 * new Date() => DD.MM.YYYY
 * @param {*} dat
 * @returns
 */
const dataFormat = (dat = new Date()): string => {
  const Day = addNull(String(dat.getUTCDate()));
  const Month = addNull(String(dat.getMonth() + 1));
  const Yeard = dat.getFullYear();

  const splitData = `${Day}.${Month}.${Yeard}`;
  return splitData;
};

const timeFormat = (dat = new Date()): string => {
  const Hours = addNull(String(dat.getHours()));
  const Minute = addNull(String(dat.getMinutes()));
  const splitTime = `${Hours}:${Minute}`;
  return splitTime;
};

const parseDate = (dat = new Date()): string => {
  const Year = dat.getFullYear();
  const Mount = addNull(String(dat.getMonth() + 1));
  const Weekly = addNull(String(dat.getDate()));

  const Hours = addNull(String(dat.getHours()));
  const Minute = addNull(String(dat.getMinutes()));
  const Seconds = addNull(String(dat.getSeconds()));
  const splitTime = `${Weekly}.${Mount}.${Year} ${Hours}:${Minute}:${Seconds}`;

  return splitTime;
};

const dateIncrementHors = (date, hors): IDateIncrementHors | null => {
  if (!date || date.split('.').length != 3) return null;
  let day = Number(date.split('.')[0]);
  let mount = Number(date.split('.')[1]);
  let year = Number(date.split('.')[2]);

  let endDayMount = new Date(year, mount, 0).getDate();

  let iterationHors = Math.floor(hors / 24);
  let sumDay = day + iterationHors;
  const lastDay = day;
  day = day + iterationHors;

  while (sumDay > endDayMount) {
    mount = mount + 1;
    if (mount > 12) {
      mount = 1;
      year++;
    }
    day = 1;

    iterationHors = iterationHors - (endDayMount - lastDay);
    endDayMount = new Date(year, mount, 0).getDate();
    sumDay = day + iterationHors;
    day = iterationHors - 1 || 1;
  }

  return { day, mount, year, iterationHors };
};

/**
 *  Сравнения дат. типа: '2022-01-20 00:00:00.000+03'
 *  В зависимости от условия выдает тип Boolean.
 * @param {*} one_date
 * @param {*} two_date
 * @param {*} operation
 * @returns boolean
 */
const comparisonTimestamp = (
  one_date: string | Date = new Date(),
  two_date: string | Date = new Date(),
  operation = '=='
): boolean => {
  const d1 = dateToTimestampFormat(one_date);
  const d2 = dateToTimestampFormat(two_date);

  let result;
  switch (operation) {
    case '==':
      result = Date.parse(d1) == Date.parse(d2);
      break;
    case '<':
      result = Date.parse(d1) < Date.parse(d2);
      break;
    case '>':
      result = Date.parse(d1) > Date.parse(d2);
      break;
    case '<=':
      result = Date.parse(d1) <= Date.parse(d2);
      break;
    case '>=':
      result = Date.parse(d1) >= Date.parse(d2);
      break;
    case '!=':
      result = Date.parse(d1) != Date.parse(d2);
      break;
  }

  return result;
};

/**
 *  Сравнения дат. типа: '10.03.2022'
 *  В зависимости от условия выдает тип Boolean.
 * @param {*} one_date
 * @param {*} two_date
 * @param {*} operation
 * @returns boolean
 */
const comparison = (
  one_date = new Date().toLocaleDateString('ru-RU'),
  two_date = new Date().toLocaleDateString('ru-RU'),
  operation = '=='
): boolean => {
  const d1 = utfDate(one_date);
  const d2 = utfDate(two_date);

  function utfDate(d: string) {
    if (!d) return '';
    const ds = d.split('.').reverse().join('-') + 'T10:10:10Z';
    return ds;
  }

  let result;
  switch (operation) {
    case '==':
      result = Date.parse(d1) == Date.parse(d2);
      break;
    case '<':
      result = Date.parse(d1) < Date.parse(d2);
      break;
    case '>':
      result = Date.parse(d1) > Date.parse(d2);
      break;
    case '<=':
      result = Date.parse(d1) <= Date.parse(d2);
      break;
    case '>=':
      result = Date.parse(d1) >= Date.parse(d2);
      break;
    case '!=':
      result = Date.parse(d1) != Date.parse(d2);
      break;
  }

  return result;
};

/**
 * Преобразует строку DD.MM.YYYY в формат даты new Date()
 * @param {*} date
 * @returns
 */
const toFormatString = (date): string => {
  if (!date || typeof date != 'string') return '';

  const spl = date?.split('.');
  return `${spl[2]}-${spl[1]}-${spl[0]}T10:20:30Z`;
};

const dateDifference = (date1: string | Date, date2: string | Date): number => {
  if (!date2) return 0;
  const formatedFirstDate = date1 ? new Date(date1) : new Date();
  const diffInMillis =
    new Date(date2).getTime() - new Date(formatedFirstDate).getTime();
  const diffInDays = diffInMillis / (1000 * 60 * 60 * 24);

  return Math.ceil(diffInDays);
};

const sortState = (arr: any[], operation: '<' | '>') => {
  for (const obj in arr) {
    for (const obj2 in arr) {
      if (operation == '<')
        if (Date.parse(arr[obj].createdAt) < Date.parse(arr[obj2].createdAt)) {
          const detal = arr[obj2];
          arr[obj2] = arr[obj];
          arr[obj] = detal;
        }
      if (operation == '>')
        if (Date.parse(arr[obj].createdAt) > Date.parse(arr[obj2].createdAt)) {
          const variabl = arr[obj2];
          arr[obj2] = arr[obj];
          arr[obj] = variabl;
        }
    }
  }

  return operation == '<' ? '>' : '<';
};

/**
 *  Сортирует Задачи на отгрузку по дате планируемой отгрузки
 *  по третьему параметру сортирует сверху вниз или наоборот
 * @param {*} noSortArr
 * @param {*} field
 * @param {*} firstIs
 * @returns
 */
const differencesShipments = (
  noSortArr: any[],
  field = 'date_shipments',
  firstIs = true
): any[] => {
  for (const ship of noSortArr) {
    if (ship[field]) ship.difference = dateDifference(undefined, ship[field]);
    else ship.difference = 0;
  }
  const arr = noSortArr.sort((a, b) =>
    firstIs ? a.difference - b.difference : b.difference - a.difference
  );
  return arr;
};

const shipmentsNull = data => {
  for (const item of data) {
    if (!item.number_order) continue;
    shipmentsNullOne(item.number_order);
  }
};

const shipmentsNullOne = (item): any => {
  if (!item) return item;
  const str = item.split('от');
  if (!str.length || str.length != 2) return item;

  if (str[0].indexOf('/', 0) === -1) {
    str[0] += ' /0 ';
    item = str[0] + str[1];
  }
  return item;
};

export {
  getReversDate,
  showMessage,
  photoPreloadUrl,
  dataFormat,
  timeFormat,
  dateIncrementHors,
  comparison,
  dateDifference,
  differencesShipments,
  sortState,
  shipmentsNull,
  shipmentsNullOne,
  toFormatString,
  parseDate,
  dateToFormat,
  dateToTimestampFormat,
  isImage,
  comparisonTimestamp
};
