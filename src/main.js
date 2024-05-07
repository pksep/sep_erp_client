import App from './App.vue';
import store from './store';
import router from './router';
import { createApp } from 'vue';
import Unicon from 'vue-unicons';
import Loader from '@/UI/Loader';
import Search from '@/UI/Search';
import i18n from './langs/config';
import * as workers from './workers';
import Pagination from '@/UI/Pagination';
import MiniLoader from '@/UI/MiniLoader';
import FileLoader from '@/UI/DragDropFile';
import QuickFilter from '@/UI/QuickFilter';
import { PATH_TO_SOCKET } from '@/js/path';
import InformFolder from '@/UI/InformFolder';
import Multiselect from '@vueform/multiselect';
import MiniNavigation from '@/UI/MiniNavigation';
import { setupCalendar, Calendar, DatePicker } from 'v-calendar';
import { createPinia } from 'pinia';

import {
  uniImport,
  uniTimes,
  uniSetting,
  uniUser,
  uniPower,
  uniHouseUserMonochrome,
  uniPlay,
  uniTrash,
  uniSearchAlt,
  uniCheck,
  uniHistory,
  uniMinusSquareFull,
  uniGlassTea,
  uniPen,
  uniStar,
  uniExclamation,
  uniAlignCenterV,
  uniOkta,
  uniBooks,
  uniExternalLinkAlt,
  uniShareAlt,
  uniArrowDown,
  uniAngleRightB,
  uniAngleLeftB,
  uniSync,
  uniComment,
  uniCircle,
  uniSlidersV,
  uniMessage,
  uniPaperclip
} from 'vue-unicons/dist/icons';

Unicon.add([
  uniImport,
  uniAlignCenterV,
  uniOkta,
  uniExclamation,
  uniPen,
  uniGlassTea,
  uniStar,
  uniHistory,
  uniMinusSquareFull,
  uniTimes,
  uniSetting,
  uniUser,
  uniPower,
  uniHouseUserMonochrome,
  uniPlay,
  uniTrash,
  uniSearchAlt,
  uniCheck,
  uniBooks,
  uniExternalLinkAlt,
  uniShareAlt,
  uniArrowDown,
  uniAngleRightB,
  uniAngleLeftB,
  uniSync,
  uniComment,
  uniCircle,
  uniSlidersV,
  uniMessage,
  uniPaperclip
]);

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
  .use(workers)
  .use(setupCalendar, {})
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
  .use(Unicon, {
    height: 32,
    width: 32
  })
  .mount('#app');
