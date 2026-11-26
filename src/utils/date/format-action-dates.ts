import { getLocalDateAndTime } from './date-to-locale';

const ACTION_DATE_REGEXP =
  /<time datetime="(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z)">[^<]*<\/time>/g;

/** Показывает отмеченные сервером даты истории в часовом поясе браузера. */
export const formatActionDates = (text: string): string => {
  // Старые даты без пояса и разметку ссылок оставляем без предположений о UTC.
  return text.replace(
    ACTION_DATE_REGEXP,
    (markup: string, timestamp: string): string => {
      const date = new Date(timestamp);

      // Повреждённая запись не должна мешать открытию остальной истории.
      if (Number.isNaN(date.getTime())) return markup;

      return getLocalDateAndTime(date);
    }
  );
};
