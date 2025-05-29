import i18n from '@/langs/config';

const getLocalDate = (date?: string | Date): string => {
  if (!date) return '';
  return (typeof date === 'string' ? new Date(date) : date).toLocaleString(
    i18n.global.locale.value
  );
};

export { getLocalDate };
