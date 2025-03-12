import App from '@/App.vue';
import router from '@/router';
import { createApp } from 'vue';
import Loader from '@/UI/Loader.vue';
import Search from '@/UI/Search.vue';
import i18n from '@/langs/config';
import '@/workers';
import Pagination from '@/UI/Pagination.vue';
import MiniLoader from '@/UI/MiniLoader.vue';
import FileLoader from '@/UI/DragDropFile.vue';
import QuickFilter from '@/UI/QuickFilter.vue';
import InformFolder from '@/UI/InformFolder.vue';
import Multiselect from '@vueform/multiselect';
import MiniNavigation from '@/UI/MiniNavigation.vue';
import { setupCalendar, Calendar, DatePicker } from 'v-calendar';
import { createPinia } from 'pinia';
import Unicon from '@/utils/unicons';
import 'v-calendar/style.css';

const app = createApp(App);
const piniaStore = createPinia();

// Modificate Translit
app.config.globalProperties.$tt = (mainKey, subKey = '') => {
  const fullKey = subKey ? `${mainKey}.${subKey.toLowerCase()}` : mainKey;
  const translite = i18n.global.t(fullKey);
  // ЧТОбы избежать дублежа слов для английского
  if (translite === fullKey && subKey) {
    return subKey;
  }

  return translite;
};
console.log(i18n);
document.documentElement.setAttribute('lang', i18n.global.locale.value);

app.config.warnHandler = (msg, instance, trace) => {
  if (msg.includes('Extraneous non-props attributes')) {
    return;
  }
  console.warn(msg, trace);
};

app
  .use(piniaStore)
  .use(i18n)
  .use(router)
  .use(setupCalendar, {})
  // @ts-ignore
  .use(Unicon, {
    height: 32,
    width: 32
  })
  .component('Loader', Loader)
  .component('Search', Search)
  .component('MiniLoader', MiniLoader)
  .component('Calendar', Calendar)
  .component('DatePicker', DatePicker)
  .component('FileLoader', FileLoader)
  .component('QuickFilter', QuickFilter)
  .component('InformFolder', InformFolder)
  .component('MiniNavigation', MiniNavigation)
  .component('Multiselect', Multiselect)
  .component('Pagination', Pagination)
  .mount('#app');
