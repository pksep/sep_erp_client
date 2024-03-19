import { nextTick } from 'vue';
import { createRouter, createWebHistory } from 'vue-router';
import { useStore } from 'vuex';

// Views
import WorkTable from '@/views/WorkTable';
import settings from '@/views/Settings';
import UsersPage from '@/views/settings/UsersPage';
import EdizmPage from '@/views/settings/EdizmPage';
import MaterialsPage from '@/views/settings/MaterialsPage';
import OperationTehPage from '@/views/settings/OperationTehPage';
import InstrOsnastPage from '@/views/settings/InstrOsnastPage';
import BaseOborud from '@/views/settings/BaseOborud';
import BaseTechInvPage from '@/views/settings/BaseTechInvPage';
import DiffSklad from '@/views/settings/DiffSklad';
import UthetWorkTimePage from '@/views/settings/UthetWorkTimePage';
import RoliUserPage from '@/views/settings/RoliUserPage';
import DolznUser from '@/views/settings/DolznUser';
import LibbaryPage from '@/views/settings/LibbaryPage';
import PriceHorsPage from '@/views/settings/PriceHorsPage';
import SaveBaseData from '@/views/settings/SaveBaseData';
import AddEditUser from '@/views/settings/AddEditUser';
import FileBase from '@/views/FileBase';
import BaseMaterial from '@/views/BaseMaterial';
import BaseBuyer from '@/views/BaseBuyer';
import BaseProvider from '@/views/BaseProvider';
import BaseTools from '@/views/BaseTools';
import BaseEquipment from '@/views/BaseEquipment';
import BaseDetals from '@/views/BaseDetals';
import Sclad from '@/views/Sclad';
import CbEd from '@/views/CbEd';
import Product from '@/views/Product';
import IssueShipment from '@/views/IssueShipment';
import Assembly from '@/views/Assembly';
import Metalloworking from '@/views/Metalloworking';
import Library from '@/views/Library';
import ResultWork from '@/views/ResultWork';
import Issues from '@/views/Issues';
import BaseInventary from '@/views/BaseInventary';
import Archive from '@/views/Archive';
import Actions from '@/views/Actions';

// Components
import AddMaterialBase from '@/components/Materials/BaseMaterialAdd';
import AddEditBaseProvider from '@/components/BaseProvider/AddEdit';
import AddBaseInstrument from '@/components/Instrument/BaseInstrumentAdd';
import EditBaseInstrument from '@/components/Instrument/BaseInstrumentEdit';
import AddBaseEquipment from '@/components/Equipment/BaseEquipmentAdd';
import EditBaseEquipment from '@/components/Equipment/BaseEquipmentEdit';
import AddDetal from '@/components/BaseDetal/AddDetal';
import EditDetal from '@/components/BaseDetal/EditDetal';
import CreateCbEd from '@/components/CbEd/CreateCbed';
import EditCbEd from '@/components/CbEd/EditCbed';
import CreateProduct from '@/components/BaseProduct/CreateProduct';
import EditProduct from '@/components/BaseProduct/EditProduct';
import CreateBuyer from '@/components/BaseBuyer/AddBuyer';
import EditBuyer from '@/components/BaseBuyer/EditBuyer';
import NotFound from '@/UI/NotFound';
import AddOrder from '@/components/IssueShipment/AddOrder';
import OparationDetalAssembly from '@/components/Assembly/OperationAssemble';
import OparationDetalMetalloworking from '@/components/Metalloworking/OperationMetall';
import BaseInventaryEdit from '@/components/Inventary/AddEdit';

// Sclad
import DefcitDetal from '@/components/Sclad/DeficitDetal/DeficitDetal';
import DeficitMaterial from '@/components/Sclad/DeficitMaterial/DeficitMaterial';
import DeficitCbed from '@/components/Sclad/DeficitCbed/DeficitCbed';
import DeficitIzd from '@/components/Sclad/DeficitIzd/DeficitIzd';
import OrderSuppliers from '@/components/Sclad/OrderSuppliers/OrderSuppliers';
import CompletCbed from '@/components/Sclad/Complect/CompletCbed/CompletCbed';
import CompletIzd from '@/components/Sclad/Complect/ComplectIzd/ComplectIzd';
import IssueToPull from '@/components/Sclad/IssueToPull/IssueToPull';
import OrderToWay from '@/components/Sclad/OrderToWay/IndexWay';
import MovingOrder from '@/components/Sclad/MovingOrder/Index';
import OstatolMat from '@/components/Sclad/OstatkiMat/Index';
import OstatolProdCbDet from '@/components/Sclad/OstatkPCBD/Index';
import DefMatPlan from '@/components/Sclad/DefMatPlan/Index';
import DefMatPlanAssembly from '@/components/Sclad/DefMatPlanAss/Index';
import CuttingCircle from '@/components/Sclad/CuttingCircle/Index';
import CuttingList from '@/components/Sclad/CuttingList/Index';
import ConsumptionAll from '@/components/Sclad/ConsumptionAll/Index';
import ConsumptionSclad from '@/components/Sclad/ConsumptionSclad/Index';
import ComingSclad from '@/components/Sclad/ComingToSclad/Index';
import ScladTrash from '@/components/Sclad/ScladTrash/Index';
import OrderComplite from '@/components/Sclad/OrderComplit/Index';
import MetalloworkingSclad from '@/components/Sclad/MetalloworkingSclad/Index';
import AssemblySclad from '@/components/Sclad/AssemblySclad/Index';
import ComplectMetall from '@/components/Sclad/ComplectMetall/Index';
import Complectkit from '@/components/Sclad/Complect/ComplectKit/Index';
import Revision from '@/components/Sclad/Revision/Index';
import MovementObject from '@/components/Sclad/MovementObject/Index';
import { ReqSse } from '../js/req';
import accessesFunction from '../js/assets';
import { showMessage } from '../js';
import { v4 } from 'uuid';

const routes = [
  {
    path: '/inventary/:edit/',
    name: 'Редактировать Технику|Инвентарь',
    component: BaseInventaryEdit,
    props: true,
  },
  {
    path: '/inventary/create/',
    name: 'Создать Технику|Инвентарь',
    component: BaseInventaryEdit,
  },
  {
    path: '/inventary',
    name: 'База Техники и Инвентаря',
    component: BaseInventary,
  },
  {
    path: '/archive',
    name: 'Архив',
    component: Archive,
  },
  {
    path: '/metalloworking/operation-metall/:operation/:name_operation',
    name: 'Операции Металлообработки',
    component: OparationDetalMetalloworking,
    props: true,
  },
  {
    path: '/assembly/operation-assemble/:operation/:name_operation',
    name: 'Операции сборки',
    component: OparationDetalAssembly,
    props: true,
  },
  {
    path: '/scladtrash',
    name: 'Склад отходов',
    component: ScladTrash,
  },
  {
    path: '/comingsclad',
    name: 'Приход на склад',
    component: ComingSclad,
  },
  {
    path: '/consumptionsclad',
    name: 'Расход склада',
    component: ConsumptionSclad,
  },
  {
    path: '/consumptionall',
    name: 'Расход всего',
    component: ConsumptionAll,
  },
  {
    path: '/cuttinglist',
    name: 'Резка листа',
    component: CuttingList,
  },
  {
    path: '/complectmetall',
    name: 'Комплектация Металлообработки',
    component: ComplectMetall,
  },
  {
    path: '/complect_kit/:assembly_id',
    name: 'Скомплектованные наборы',
    component: Complectkit,
    props: true,
  },
  {
    path: '/cuttingcircle',
    name: 'Резка круга',
    component: CuttingCircle,
  },
  {
    path: '/defmatplanass',
    name: 'Дефицит на сборку',
    component: DefMatPlanAssembly,
  },
  {
    path: '/defmatplan',
    name: 'Дефицит на металлообработку',
    component: DefMatPlan,
  },
  {
    path: '/ostatokprod',
    name: 'Остаток продукции',
    component: OstatolProdCbDet,
  },
  {
    path: '/ostatolmat',
    name: 'Остаток материалов',
    component: OstatolMat,
  },
  {
    path: '/movingorder',
    name: 'Перемещение',
    component: MovingOrder,
  },
  {
    path: '/ordertoway',
    name: 'Заказано / в пути',
    component: OrderToWay,
  },
  {
    path: '/issuetopull',
    name: 'Склад Задачи на отгрузку',
    component: IssueToPull,
  },
  {
    path: '/completcbed',
    name: 'Комплектация сборок ',
    component: CompletCbed,
  },
  {
    path: '/complectizd',
    name: 'Комплектация изделий ',
    component: CompletIzd,
  },
  {
    path: '/ordersuppliers',
    name: 'Заказы у поставщиков ',
    component: OrderSuppliers,
  },
  {
    path: '/issues',
    name: 'Задачи ',
    component: Issues,
  },
  {
    path: '/resultwork',
    name: 'Результаты работ ',
    component: ResultWork,
  },
  {
    path: '/library',
    name: 'Библиотека ',
    component: Library,
  },
  {
    path: '/metalloworking',
    name: 'Металлообработка',
    component: Metalloworking,
  },
  {
    path: '/assembly',
    name: 'Сборка',
    component: Assembly,
  },
  {
    path: '/addorder/:edit/:parent/:id',
    name: 'Добавить Заказ',
    component: AddOrder,
    props: true,
  },
  {
    path: '/issueshipment',
    name: 'Задачи на отгрузку',
    component: IssueShipment,
  },
  {
    path: '/deficitcbed',
    name: 'Дефицит сборок',
    component: DeficitCbed,
  },
  {
    path: '/deficitizd',
    name: 'Дефицит Изделий',
    component: DeficitIzd,
  },
  {
    path: '/deficitmaterial',
    name: 'Дефицит материалов',
    component: DeficitMaterial,
  },
  {
    path: '/deficitdetal',
    name: 'Дефицит деталей',
    component: DefcitDetal,
  },
  {
    path: '/buyer/edit',
    name: 'Редактировать покупателя',
    component: EditBuyer,
  },
  {
    path: '/buyer/create',
    name: 'Создать покупателя',
    component: CreateBuyer,
  },
  {
    path: '/product/edit/:copy/:id',
    name: 'Обновление Изделия',
    component: EditProduct,
  },
  {
    path: '/cbed/edit/:copy/:id',
    name: 'Обновление',
    component: EditCbEd,
  },
  {
    path: '/createproduct',
    name: 'Создать изделие',
    component: CreateProduct,
  },
  {
    path: '/cbed/create',
    name: 'Создать Сборочную Ед.',
    component: CreateCbEd,
  },
  {
    path: '/product',
    name: 'Продукция НПО Автомотив',
    component: Product,
  },
  {
    path: '/cbed',
    name: 'Сборочная Еденица',
    component: CbEd,
  },
  {
    path: '/sclad',
    name: 'Склад',
    component: Sclad,
  },
  {
    path: '/detal/edit/:editAndCopt/:id',
    name: 'Редактировать Деталь',
    component: EditDetal,
    props: true,
  },
  {
    path: '/detal/add',
    name: 'Добавить деталь',
    component: AddDetal,
  },
  {
    path: '/equipment/edit/:copy/:id',
    name: 'Редактировать/Копировать Оборудование',
    component: EditBaseEquipment,
    props: true,
  },
  {
    path: '/equipment/add',
    name: 'Добавить Оборудование',
    component: AddBaseEquipment,
  },
  {
    path: '/instrument/edit/:copy/:id',
    name: 'Редактировать инструмент',
    component: EditBaseInstrument,
    props: true,
  },
  {
    path: '/instrument/add/:type',
    name: 'Добавить инструмент',
    component: AddBaseInstrument,
    props: true,
  },
  {
    path: '/baseprovider/addedit/:type',
    name: 'Добавить/Редактировать Поставщика',
    component: AddEditBaseProvider,
    props: true,
  },
  {
    path: '/',
    name: 'Главная',
    component: WorkTable,
  },
  {
    path: '/material/add/:type/:id',
    name: 'Создать/Редактировать',
    component: AddMaterialBase,
    props: true,
  },
  {
    path: '/basedetals',
    name: 'База Деталей',
    component: BaseDetals,
  },
  {
    path: '/baseequipment',
    name: 'База Оборудования',
    component: BaseEquipment,
  },
  {
    path: '/basetools',
    name: 'База Инструмента',
    component: BaseTools,
  },
  {
    path: '/baseprovider',
    name: 'База Поставщиков',
    component: BaseProvider,
  },
  {
    path: '/basebuyer',
    name: 'База Покупателей',
    component: BaseBuyer,
  },
  {
    path: '/basematerial',
    name: 'База Материалов',
    component: BaseMaterial,
  },
  {
    path: '/filebase',
    name: 'База Файлов',
    component: FileBase,
  },
  {
    path: '/settings',
    name: 'Настройки',
    component: settings,
  },
  {
    path: '/employee/edit/:title',
    name: 'Добавить Пользователя',
    component: AddEditUser,
    props: true,
  },
  {
    path: '/employee',
    name: 'Пользователи',
    component: UsersPage,
  },
  {
    path: '/edizm',
    name: 'Единицы измерений',
    component: EdizmPage,
  },
  {
    path: '/materials/:instance',
    name: 'Материалы',
    component: MaterialsPage,
  },
  {
    path: '/opertechproc',
    name: 'Типы Операций',
    component: OperationTehPage,
  },
  {
    path: '/instrosn',
    name: 'Инструмент и Оснастка',
    component: InstrOsnastPage,
  },
  {
    path: '/baseoborud',
    name: 'Оборудование',
    component: BaseOborud,
  },
  {
    path: '/basetech',
    name: 'Техника и Инвентарь',
    component: BaseTechInvPage,
  },
  {
    path: '/diffsklad',
    name: 'Дефицит',
    component: DiffSklad,
  },
  {
    path: '/uthetwtime',
    name: 'Учет Времени',
    component: UthetWorkTimePage,
  },
  {
    path: '/rolesuser',
    name: 'Роли',
    component: RoliUserPage,
  },
  {
    path: '/dolznuser',
    name: 'Должности',
    component: DolznUser,
  },
  {
    path: '/libbarysetting',
    name: 'Библиотека',
    component: LibbaryPage,
  },
  {
    path: '/pricehors',
    name: 'Стоимость норма-часа',
    component: PriceHorsPage,
  },
  {
    path: '/savebasedata',
    name: 'База Данных',
    component: SaveBaseData,
  },
  {
    path: '/ordercomplit',
    name: 'Отгруженные заказы',
    component: OrderComplite,
  },
  {
    path: '/metalloworkingsclad',
    name: 'Металлообработка склад',
    component: MetalloworkingSclad,
  },
  {
    path: '/assemblysclad',
    name: 'Сборка склад',
    component: AssemblySclad,
  },
  {
    path: '/revision',
    name: 'Ревизия',
    component: Revision,
  },
  {
    path: '/movement-object',
    name: 'Движение Изд, СБ, Д',
    component: MovementObject,
  },
  {
    path: '/:catchAll(.*)',
    name: 'Страница не найдена',
    component: NotFound,
  },
  {
    path: '/actions',
    name: 'Действия пользователей',
    component: Actions,
  },
];

const router = createRouter({
  history: createWebHistory(process.env.BASE_URL),
  routes,
});

let eventSSEListeners = [];
let users = [];
let rolesLoaded = false;

router.beforeEach(() => {
  const store = useStore();
  store.commit('removeAllUserActionNotified');
  store.commit('removeAllSseNotified');

  for (const el of eventSSEListeners) {
    el.close();
  }

  eventSSEListeners = [];
});

router.beforeEach(async (to, from, next) => {
  const store = useStore();

  if (!rolesLoaded) {
    await store.dispatch('loadRoleAccesses');
    rolesLoaded = true;
  }

  const roleAccesses = store.getters.getRoleAccesses;

  if (!roleAccesses?.accesses) {
    return;
  }
  console.log(roleAccesses.accesses, 'acesses');
  const hasAccess = accessesFunction(to.path, roleAccesses.accesses);
  if (Boolean(hasAccess)) {
    next();
  } else {
    showMessage(
      'Ограниченный доступ',
      'У вас нет доступа к данной странице',
      'w',
    );
  }
});

router.afterEach(async (to) => {
  nextTick(() => (document.title = to?.name || 'NPO Автоматив'));

  const store = useStore();

  if (!users.length)
    users = await store.dispatch('getAllUsers', {
      light: true,
      checked_caсhе: true,
    });

  const watchPaths = matchPathActNotified(to.path); // Очшиаем стейт и старый слушатель и активируем новый слушатель.
  if (watchPaths && watchPaths.length) {
    for (const wp of watchPaths) {
      const el = createWatchSSEvent(wp, store, users);
      if (el) eventSSEListeners.push(el);
    }
  }
});

export default router;

function createWatchSSEvent(wp, store, users) {
  if (!wp) return null;
  const el = ReqSse(wp);

  el.onmessage = ({ data }) => {
    if (!data || typeof data !== 'string') return;

    try {
      const { message, user_id } = JSON.parse(data);
      if (!user_id || !message) return;

      for (const item of users) {
        if (item.id != user_id) continue;

        store.commit('addSSeNotified', {
          message,
          login: item?.login,
          id: v4(),
        });
        break;
      }
    } catch (err) {
      console.error(err);
    }
  };

  return el;
}

/**
 * Если перешли по пути ... подписываемся на события ...
 * @param {*} path
 * @returns
 */
const matchPathActNotified = (path) => {
  const watchingPaths = [];

  switch (path) {
    // ----- Deficits
    case '/deficitizd':
      watchingPaths.push('api/sclad/sse-deficit');
      break;
    case '/deficitcbed':
      watchingPaths.push('api/sclad/sse-deficit');
      break;
    case '/deficitdetal':
      watchingPaths.push('api/sclad/sse-deficit-detal');
      break;
    // ----- Workings
    case '/metalloworking':
      watchingPaths.push('api/metaloworking/sse-metalloworking');
      break;
    case '/metalloworkingsclad':
      watchingPaths.push('api/metaloworking/sse-metalloworking');
      break;
    case '/assembly':
      watchingPaths.push('api/assemble/sse-assembly');
      break;
    case '/assemblysclad':
      watchingPaths.push('api/assemble/sse-assembly');
      break;
    case '/completcbed':
      watchingPaths.push('api/assemble/sse-cbed-kit');
      break;
    case '/complectizd':
      watchingPaths.push('api/assemble/sse-product-kit');
      break;
    case '/complect_kit':
      watchingPaths.push('api/assemble/sse-complect-kit');
      break;
  }

  return watchingPaths;
};
