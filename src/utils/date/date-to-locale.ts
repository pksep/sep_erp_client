import i18n from '@/langs/config';

const getLocalDate = (date?: string): string => {
    if (!date) return '';
    return new Date(date).toLocaleString(i18n.global.locale.value);
};

export { getLocalDate };
