import i18n from '@/langs/config';

const getLocalDate = (date?: string | Date): string => {
  if (!date) return '';
  return (typeof date === 'string' ? new Date(date) : date).toLocaleString(
    i18n.global.locale.value
  );
};

const getLocalTime = (date?: string | Date): string => {
  if (!date) return '';

  const dateObj = typeof date === 'string' ? new Date(date) : date;

  return dateObj.toLocaleTimeString(i18n.global.locale.value, {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  });
};

export { getLocalDate, getLocalTime };
