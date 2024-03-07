import { createI18n } from 'vue-i18n';
import en from './en.js';
import ru from './ru.js';

const i18n = createI18n({
  legacy: true,
  locale: 'ru',
  fallbackLocale: 'en',
  messages: {
    en,
    ru,
  },
});

export default i18n;
