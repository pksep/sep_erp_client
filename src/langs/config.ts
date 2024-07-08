import { createI18n } from 'vue-i18n';
import En from './en';
import Ru from './ru';

if (!localStorage.getItem('SELECT-LANG-LOCALE')) {
  localStorage.setItem('SELECT-LANG-LOCALE', 'Ru');
}

const i18n = createI18n({
  legacy: true,
  locale: localStorage.getItem('SELECT-LANG-LOCALE'),
  fallbackLocale: 'En',
  messages: {
    En,
    Ru
  }
});

export default i18n;
