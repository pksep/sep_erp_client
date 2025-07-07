import { v4 } from 'uuid';
import { useNotificationsStore } from '@/stores/notifications';
import type { ModelUser } from '@sep-erp-server/zod-shared';
import { ONE_DAY, areDatesEqual } from './date/default-date';
import type { IRangeForDatePicker, OptionsObject } from 'sep-yui';
import { sha256 } from 'js-sha256';
import _ from 'lodash';

const showMessage = (
  title: string,
  message: string,
  type = 'i',
  id = v4()
): void => {
  const notificationStore = useNotificationsStore();

  if (message) {
    let messageType: string;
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

const checkIsArrayExist = (arr: any[]): boolean =>
  arr.map(el => el?.length).reduce((acc, a) => acc + a, 0) > 0;

const getImageString = async (cdnURL: string, img: string): Promise<string> => {
  const baseUrl = '/img';
  if (!(!img && img === 'ava_defolt.png')) {
    return `${baseUrl}/avatar.svg`;
  }
  const serverPath = `${cdnURL}${img}`;
  const getImageFromCDN = await fetch(serverPath, { method: 'HEAD' });
  if (img && img != 'ava_defolt.png' && getImageFromCDN.ok) {
    return serverPath;
  }
  return `${baseUrl}/avatar.svg`;
};

const unwrapTitle = (objectItems: ModelUser[]): OptionsObject[] =>
  objectItems.map(item => ({ key: item.login, value: item.initial }));

const getDefaultDate = (
  year: number = 2020,
  endYear?: number
): IRangeForDatePicker => {
  const start = new Date(year, 0, 1); // January 1st of the given year

  let end: Date;
  if (endYear !== undefined) {
    end = new Date(endYear, 11, 31); // December 31st of the endYear
    end.setHours(23, 59, 59, 59);
  } else {
    end = new Date();
    end.setHours(23, 59, 59, 59);
  }

  return { start, end };
};

const toPascalCase = (input: string): string => {
  return input
    .split(/[^a-zA-Z0-9]+/)
    .map(word => {
      if (word.length > 0) {
        return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
      }
      return '';
    })
    .join('');
};

const toShortText = (str: string, length = 100) => {
  if (str?.length > length) {
    return str.slice(0, length - 3) + '...';
  }

  return str;
};

const checkNameExistingHandleUtilit = async (
  name: string,
  hashObjet: any,
  checkFunction: any,
  entityId: number
): Promise<boolean> => {
  const hash = sha256(name);

  let entityWithSameNameId;

  if (Object.prototype.hasOwnProperty.call(hashObjet, hash)) {
    entityWithSameNameId = hashObjet[hash];
  } else {
    entityWithSameNameId = await checkFunction();
    hashObjet[hash] = entityWithSameNameId;
  }

  const isDuplicateName =
    (entityId !== entityWithSameNameId || !entityId) && entityWithSameNameId;

  if (isDuplicateName) {
    showMessage('', 'Сущность с данным наименованием уже существует', 'w');
    return false;
  }

  return true;
};

const mergeAttributes = (original: any[], updates: any[]): any[] => {
  const existingIds = new Set(original.map(e => e.id));
  const updatesById = _.keyBy(
    updates.filter(e => !existingIds.has(e.id)),
    'id'
  );

  const merged = original.map(e =>
    updatesById[e.id] ? { ...e, ...updatesById[e.id] } : e
  );

  const additions = updates.filter(e => !existingIds.has(e.id));
  return [...merged, ...additions];
};

export {
  showMessage,
  checkIsArrayExist,
  getImageString,
  unwrapTitle,
  ONE_DAY,
  checkNameExistingHandleUtilit,
  getDefaultDate,
  areDatesEqual,
  toPascalCase,
  toShortText,
  mergeAttributes
};
