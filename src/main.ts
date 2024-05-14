import App from './App.vue';
import store from './store';
import router from './router';
import { createApp } from 'vue';
import Loader from '@/UI/Loader.vue';
import Search from '@/UI/Search.vue';
import i18n from './langs/config';
import './workers';
import Pagination from '@/UI/Pagination.vue';
import MiniLoader from '@/UI/MiniLoader.vue';
import FileLoader from '@/UI/DragDropFile.vue';
import QuickFilter from '@/UI/QuickFilter.vue';
import { PATH_TO_SOCKET } from '@/js/path';
import InformFolder from '@/UI/InformFolder.vue';
import Multiselect from '@vueform/multiselect';
import MiniNavigation from '@/UI/MiniNavigation.vue';
import { setupCalendar, Calendar, DatePicker } from 'v-calendar';
import { createPinia } from 'pinia';
import Unicon from './js/unicons';

console.log('PATH_TO_SOCKET: ', PATH_TO_SOCKET);

const piniaStore = createPinia();

const app = createApp(App);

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

app
  .use(i18n)
  .use(store)
  .use(piniaStore)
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
  // .component('Unicon', Unicon)
  .mount('#app');
