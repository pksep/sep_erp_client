import App from '@/App.vue';
import router from '@/router';
import { createApp } from 'vue';
import Loader from '@/UI/Loader.vue';
import Search from '@/UI/Search.vue';
import i18n from '@/langs/config';
import { $tt } from './utils/translate';
import '@/workers';
import Pagination from '@/UI/Pagination.vue';
import MiniLoader from '@/UI/MiniLoader.vue';
import FileLoader from '@/UI/DragDropFile.vue';
import QuickFilter from '@/UI/QuickFilter.vue';
import Multiselect from '@vueform/multiselect';
import MiniNavigation from '@/UI/MiniNavigation.vue';
import { Calendar, DatePicker } from 'v-calendar';
import setupCalendar from 'v-calendar';
import { createPinia } from 'pinia';
import Unicon from '@/utils/unicons';
import Ylibrary from 'sep-yui';
import 'sep-yui/styles';
import '@fontsource-variable/inter';

// @ts-ignore
const app = createApp(App);
const piniaStore = createPinia();

// Modificate Translit
app.config.globalProperties.$tt = $tt;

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
  .use(Ylibrary)
  // @ts-ignore
  .use(Unicon, {
    height: 32,
    width: 32
  })
  // @ts-ignore
  .component('Loader', Loader)
  // @ts-ignore
  .component('Search', Search)
  // @ts-ignore
  .component('MiniLoader', MiniLoader)
  // @ts-ignore
  .component('Calendar', Calendar)
  .component('DatePicker', DatePicker)
  // @ts-ignore
  .component('FileLoader', FileLoader)
  // @ts-ignore
  .component('QuickFilter', QuickFilter)
  // @ts-ignore
  .component('MiniNavigation', MiniNavigation)
  .component('Multiselect', Multiselect)
  // @ts-ignore
  .component('Pagination', Pagination)
  .mount('#app');
