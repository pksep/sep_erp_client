// Views
import WorkTable from '@/views/WorkTable/WorkTable.vue';
import MaterialsPage from '@/views/Settings/MaterialsPage.vue';
import BaseFile from '@/views/File/BaseFile.vue';
import BaseMaterial from '@/views/Materials/BaseMaterial.vue';
import BaseTools from '@/views/Instrument/BaseTools.vue';
import BaseEquipment from '@/views/Equipment/BaseEquipment.vue';
import BaseDetals from '@/views/Detal/BaseDetals.vue';
import IssueShipment from '@/views/IssueShipment/IssueShipment.vue';
import Library from '@/views/Library/Library.vue';
import ResultWork from '@/views/ResultWork/ResultWork.vue';
import CreateProductionTask from '@/views/Production/ProductionTask/CreateProductionTask/CreateProductionTask.vue';
import ProductionTaskByUser from '@/views/Production/ProductionTask/TaskByUser.vue';
import ProductionTaskByTOperation from '@/views/Production/ProductionTask/TaskByTOperation.vue';
import SuccessAuthorizationSolidWorks from '@/views/SolidWorks/SuccessAuthorization.vue';
import BaseContacts from '@/views/Contact/BaseContacts.vue';
import BaseCompany from '@/views/Company/BaseCompany.vue';

import EditRack from '@/views/Sclad/Racks/EditRack.vue';
import CreateRack from '@/views/Sclad/Racks/CreateRack.vue';
import BaseInventary from '@/views/Inventary/BaseInventary.vue';
import BaseInventaryAdd from '@/views/Inventary/BaseInventaryAdd.vue';
import BaseInventaryEdit from '@/views/Inventary/BaseInventaryEdit.vue';
import Archive from '@/views/Archive/Archive.vue';
import OparationDetalMetalloworking from '@/views/Metalloworking/OperationMetall.vue';
import AddMaterialBase from '@/views/Materials/BaseMaterialAdd.vue';
import EditMaterialBase from '@/views/Materials/BaseMaterialEdit.vue';
import AddBaseInstrument from '@/views/Instrument/BaseInstrumentAdd.vue';
import EditBaseInstrument from '@/views/Instrument/BaseInstrumentEdit.vue';
import AddBaseEquipment from '@/views/Equipment/BaseEquipmentAdd.vue';
import EditBaseEquipment from '@/views/Equipment/BaseEquipmentEdit.vue';
import AddDetal from '@/views/Detal/AddDetal.vue';
import EditDetal from '@/views/Detal/EditDetal.vue';
import CreateCbEd from '@/views/Cbed/CreateCbed.vue';
import EditCbEd from '@/views/Cbed/EditCbed.vue';
import CreateProduct from '@/views/Product/CreateProduct.vue';
import EditProduct from '@/views/Product/EditProduct.vue';
import OperationAssembly from '@/views/Assembly/OperationAssemble.vue';
import NotFound from '@/views/UI/NotFound.vue';
import AddOrder from '@/views/IssueShipment/AddOrder.vue';
import settingsRoute from '@/router/routes/settings/settings';
import { RouteRecordRaw } from 'vue-router';
import profileRoute from '@/router/routes/profile/profile';
import OnlineBoardProduction from '@/views/OnlineBoard/OnlineBoardProduction.vue';

import { $tt } from '@/utils/translate';
import productionRoute from '@/router/routes/production/production';
import scladRoute from '@/router/routes/sclad/sclad';

const changeMeta = (to: any, from: any, next: any): void => {
  const index = routes.findIndex(route => route.name === to.name);
  const prevIndex = routes.findIndex(route => route.name === from.name);

  if (from.path !== '/' && routes[index]) {
    if (!routes[index].meta) {
      routes[index].meta = {};
    }
    if (routes[prevIndex]?.meta?.parent !== routes[index].path)
      routes[index].meta.parent = from.path;
  } else {
    routes[index].meta = { parent: to?.meta?.parent || null };
  }
  next();
};

/**
 * Объект со всеми роутами
 * значения name/path должны быть уникальны, иначе будет кидать на страницу "NotFound"
 */
export const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'main',
    component: WorkTable,
    meta: { title: 'Главная' }
  },

  {
    path: '/inventary/edit/:copy/:id',
    name: 'Редактирование техники и инвентаря',
    component: BaseInventaryEdit,
    props: true,
    meta: { parent: '/inventary' },
    beforeEnter: (to, from, next) => {
      to.name = `${to.params.copy === 'false' ? 'Редактирование' : 'Создание'} техники и инвентаря`;
      next();
    }
  },
  {
    path: '/inventary/create/',
    name: 'Создание техники и инвентаря',
    component: BaseInventaryAdd,
    meta: { parent: '/inventary' }
  },
  {
    path: '/inventary',
    name: 'База Техники и Инвентаря',
    component: BaseInventary
  },
  {
    path: '/archive',
    name: 'Архив',
    component: Archive
  },
  {
    path: '/metalloworking/operation-metall/:operation/:name_operation',
    name: 'operation-metall',
    component: OparationDetalMetalloworking,
    props: true,
    beforeEnter: changeMeta,
    meta: {
      title: 'Операции металлообработки'
    }
  },
  {
    path: '/assembly/operation-assemble/:operationId/:operationName',
    name: 'Операция сборки',
    component: OperationAssembly,
    props: true,
    beforeEnter: changeMeta
  },

  {
    path: '/racks/create',
    name: $tt('views.racks.createTitle'),
    component: CreateRack
  },
  {
    path: '/racks/edit/:id',
    name: $tt('views.racks.editTitle'),
    component: EditRack
  },

  {
    path: '/resultwork',
    name: 'Результаты работ ',
    component: ResultWork
  },
  {
    path: '/library',
    name: 'Библиотека ',
    component: Library
  },
  {
    path: '/addorder/false/false/0',
    name: 'Создание заказа',
    component: AddOrder,
    meta: { parent: '/issueshipment' }
  },
  {
    path: '/addorder/:edit/:parent/:id/',
    name: 'Редактирование заказа',
    component: AddOrder,
    props: true,
    meta: { parent: '/issueshipment' }
  },
  {
    path: '/issueshipment',
    name: 'Задачи на отгрузку',
    component: IssueShipment
  },

  {
    path: '/product/edit/:copy/:id',
    name: 'Редактирование изделия',
    component: EditProduct,
    meta: { parent: '/basedetals' },
    beforeEnter: (to, from, next) => {
      if (to.params.copy === 'false') {
        to.name = 'Редактирование изделия';
      } else {
        to.name = 'Создание изделия';
      }
      next();
    }
  },
  {
    path: '/cbed/edit/:copy/:id',
    name: 'Редактирование сборочной единицы',
    component: EditCbEd,
    meta: { parent: '/basedetals' },
    beforeEnter: (to, from, next) => {
      to.name = `${to.params.copy === 'false' ? 'Редактирование' : 'Создание'} сборочной единицы`;
      next();
    }
  },
  {
    path: '/createproduct',
    name: 'Создание изделия',
    component: CreateProduct,
    meta: { parent: '/basedetals' }
  },
  {
    path: '/cbed/create',
    name: 'Создание сборочной единицы',
    component: CreateCbEd,
    meta: { parent: '/basedetals' }
  },

  {
    path: '/detal/edit/:copy/:id',
    name: 'Редактирование детали',
    component: EditDetal,
    props: true,
    meta: { parent: '/basedetals' },
    beforeEnter: (to, from, next) => {
      to.name = `${to.params.copy === 'false' ? 'Редактирование' : 'Создание'} детали`;
      next();
    }
  },
  {
    path: '/detal/add',
    name: 'Создание детали',
    component: AddDetal,
    meta: { parent: '/basedetals' }
  },
  {
    path: '/equipment/edit/:copy/:id',
    name: 'Редактирование оборудования',
    component: EditBaseEquipment,
    props: true,
    meta: { parent: '/baseequipment' },
    beforeEnter: (to, from, next) => {
      to.name = `${to.params.copy === 'false' ? 'Редактирование' : 'Создание'} оборудования`;
      next();
    }
  },
  {
    path: '/equipment/add',
    name: 'Создание оборудования',
    component: AddBaseEquipment,
    meta: { parent: '/baseequipment' }
  },
  {
    path: '/instrument/edit/:copy/:id',
    name: 'Редактирование инструмента или оснастки',
    component: EditBaseInstrument,
    props: true,
    meta: { parent: '/basetools' },
    beforeEnter: (to, from, next) => {
      to.name = `${to.params.copy === 'false' ? 'Редактирование' : 'Создание'} инструмента или оснастки`;
      next();
    }
  },
  {
    path: '/instrument/add/:type',
    name: 'Создание инструмента или оснастки',
    component: AddBaseInstrument,
    props: true,
    meta: { parent: '/basetools' }
  },

  {
    path: '/material/add',
    name: 'Создание материала',
    component: AddMaterialBase,
    props: true,
    meta: { parent: '/basematerial' }
  },
  {
    path: '/material/edit/:copy/:id',
    name: 'Редактирование материала',
    component: EditMaterialBase,
    props: true,
    meta: { parent: '/basematerial' },
    beforeEnter: (to, from, next) => {
      to.name = `${to.params.copy === 'false' ? 'Редактирование' : 'Создание'} материала`;
      next();
    }
  },
  {
    path: '/basedetals',
    name: 'База Деталей',
    component: BaseDetals
  },
  {
    path: '/baseequipment',
    name: 'База Оборудования',
    component: BaseEquipment
  },
  {
    path: '/basetools',
    name: 'База инструмента и оснастки',
    component: BaseTools
  },
  {
    path: '/basematerial',
    name: 'База Материалов',
    component: BaseMaterial
  },
  {
    path: '/filebase',
    name: 'База Файлов',
    component: BaseFile
  },
  {
    path: '/contactbase',
    name: 'База контактов',
    component: BaseContacts
  },
  {
    path: '/companybase',
    name: 'Компании',
    component: BaseCompany
  },
  settingsRoute,
  profileRoute,
  productionRoute,
  scladRoute,

  {
    path: '/materials/:instance',
    name: 'Материалы',
    component: MaterialsPage,
    beforeEnter: (to, from, next) => {
      const instance = to.params.instance;
      switch (instance) {
        case '1':
          to.meta.title = `Базы материалов; материалы для заготовок`;
          break;
        case '2':
          to.meta.title = `Базы материалов; покупные детали`;
          break;
        case '3':
          to.meta.title = `Базы материалов; расходные материалы`;
          break;

        default:
          to.meta.title = `Базы материалов`;
          break;
      }
      next();
    }
  },

  {
    path: '/board-production',
    name: 'Онлайн табло по ПЗ',
    component: OnlineBoardProduction,
    props: route => ({
      userIdByProductionTask: route.query.userIdByProductionTask,
      orderType: route.query.orderType
    }),
    meta: { parent: '/sclad' },
    beforeEnter: changeMeta
  },
  {
    path: '/task-by-toperation',
    meta: { parent: '/production-task' },
    name: 'Производственные задания по операции',
    component: ProductionTaskByTOperation,
    beforeEnter: changeMeta
  },
  {
    path: '/online-board/:userIdByProductionTask?',
    name: 'Онлайн табло',
    component: () => import('@/views/OnlineBoard/OnlineBoard'),
    props: true,
    meta: { parent: '/sclad' },
    beforeEnter: changeMeta
  },

  {
    path: '/create-production-task/:productionType',
    name: 'Создание производственного задания',
    component: CreateProductionTask
  },
  {
    path: '/task-by-user/:taskId/:userId',
    name: 'Производственное задание для пользователя',
    component: ProductionTaskByUser,
    props: true
  },

  {
    path: '/solidworks-oidc',
    name: 'SolidWorks Синхронизация',
    component: SuccessAuthorizationSolidWorks
  },
  {
    path: '/actions',
    name: 'actions',
    component: () => import('@/views/Settings/Actions'),
    meta: {
      title: 'История действий'
    }
  },
  {
    path: '/:catchAll(.*)',
    name: 'Страница не найдена',
    component: NotFound
  }
];
