// Views
import WorkTable from '@/views/WorkTable/WorkTable.vue';
import BaseFile from '@/views/File/BaseFile.vue';
import BaseMaterial from '@/views/Materials/BaseMaterial.vue';
import BaseTools from '@/views/Instrument/BaseTools.vue';
import BaseEquipment from '@/views/Equipment/BaseEquipment.vue';
import BaseDetals from '@/views/Detal/BaseDetals.vue';
import Sclad from '@/views/Sclad/Sclad.vue';
import IssueShipment from '@/views/IssueShipment/IssueShipment.vue';
import Assembly from '@/views/Assembly/Assembly.vue';
import Metalloworking from '@/views/Metalloworking/Metalloworking.vue';
import Library from '@/views/Library/Library.vue';
import ResultWork from '@/views/ResultWork/ResultWork.vue';
import Production from '@/views/Production/Production.vue';
import ProductionTask from '@/views/Production/ProductionTask/ProductionTask.vue';
import CreateProductionTask from '@/views/Production/ProductionTask/CreateProductionTask/CreateProductionTask.vue';
import ProductionTaskByUser from '@/views/Production/ProductionTask/TaskByUser.vue';
import ProductionTaskByTOperation from '@/views/Production/ProductionTask/TaskByTOperation.vue';
import SuccessAuthorizationSolidWorks from '@/views/SolidWorks/SuccessAuthorization.vue';
import BaseContacts from '@/views/Contact/BaseContacts.vue';
import BaseCompany from '@/views/Company/BaseCompany.vue';

// Sclad
import DefcitDetal from '@/views/Sclad/DeficitDetal/DeficitDetal.vue';
import DeficitMaterial from '@/views/Sclad/DeficitMaterial/DeficitMaterial.vue';
import DeficitCbed from '@/views/Sclad/DeficitCbed/DeficitCbed.vue';
import DeficitIzd from '@/views/Sclad/DeficitIzd/DeficitIzd.vue';
import OrderSuppliers from '@/views/Sclad/OrderSuppliers/OrderSuppliers.vue';
import CompletCbed from '@/views/Sclad/Complect/CompletCbed/CompletCbed.vue';
import CompletIzd from '@/views/Sclad/Complect/ComplectIzd/ComplectIzd.vue';
import IssueToPull from '@/views/Sclad/IssueToPull/IssueToPull.vue';
import OrderToWay from '@/views/Sclad/OrderToWay/OrderToWay.vue';
import MovingOrder from '@/views/Sclad/MovingOrder/MovingOrder.vue';
import OstatolMat from '@/views/Sclad/OstatkiMat/OstatkiMat.vue';
import OstatolProdCbDet from '@/views/Sclad/OstatkPCBD/OstatkPCBD.vue';
import DefMatPlan from '@/views/Sclad/DefMatPlan/DefMatPlan.vue';
import DefMatPlanAssembly from '@/views/Sclad/DefMatPlanAss/DefMatPlanAss.vue';
import CuttingCircle from '@/views/Sclad/CuttingCircle/CuttingCircle.vue';
import CuttingList from '@/views/Sclad/CuttingList/CuttingList.vue';
import ConsumptionAll from '@/views/Sclad/ConsumptionAll/ConsumptionAll.vue';
import ConsumptionSclad from '@/views/Sclad/ConsumptionSclad/ConsumptionSclad.vue';
import ComingSclad from '@/views/Sclad/ComingToSclad/ComingToSclad.vue';
import ScladTrash from '@/views/Sclad/ScladTrash/ScladTrash.vue';
import OrderComplite from '@/views/Sclad/OrderComplit/OrderComplit.vue';
import MetalloworkingSclad from '@/views/Sclad/MetalloworkingSclad/MetalloworkingSclad.vue';
import AssemblySclad from '@/views/Sclad/AssemblySclad/AssemblySclad.vue';
import ComplectMetall from '@/views/Sclad/ComplectMetall/ComplectMetall.vue';
import Complectkit from '@/views/Sclad/Complect/ComplectKit/ComplectKit.vue';
import Revision from '@/views/Sclad/Revision/Revision.vue';
import MovementObject from '@/views/Sclad/MovementObject/MovementObject.vue';
import Rack from '@/views/Sclad/Racks/Rack.vue';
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
import settingsRoute from '@/router/routes/settings';
import { RouteRecordRaw } from 'vue-router';
import profileRoute from '@/router/routes/profile';
import OnlineBoardProduction from '@/views/OnlineBoard/OnlineBoardProduction.vue';

import { $tt } from '@/utils/translate';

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
    name: 'Главная',
    component: WorkTable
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
    path: '/scladtrash',
    name: 'Склад отходов',
    component: ScladTrash,
    meta: { parent: '/sclad' }
  },
  {
    path: '/comingsclad',
    name: 'comingsclad',
    component: ComingSclad,
    meta: {
      parent: '/sclad',
      title: 'Приход на склад от поставщиков и производства'
    }
  },
  {
    path: '/consumptionsclad',
    name: 'consumptionsclad',
    component: ConsumptionSclad,
    meta: { parent: '/sclad', title: 'Расход со склада' }
  },
  {
    path: '/consumptionall',
    name: 'Расход всего',
    component: ConsumptionAll,
    meta: { parent: '/sclad' }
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
    path: '/racks',
    name: 'Стеллаж',
    component: Rack,
    meta: { parent: '/sclad' }
  },
  {
    path: '/cuttinglist',
    name: 'cuttinglist',
    component: CuttingList,
    meta: { parent: '/sclad', title: 'Резка листа' }
  },
  {
    path: '/complectmetall',
    name: 'complectmetall',
    component: ComplectMetall,
    meta: { parent: '/sclad', title: 'Комплектация металлообработки' }
  },
  {
    path: '/complect_kit/:assembly_id/:childId/:childType',
    name: 'Скомплектованные наборы',
    component: Complectkit,
    props: true,
    meta: { parent: '/sclad' }
  },
  {
    path: '/cuttingcircle',
    name: 'cuttingcircle',
    component: CuttingCircle,
    meta: { parent: '/sclad', title: 'Резка круга профиля' }
  },
  {
    path: '/defmatplanass',
    name: 'Дефицит на сборку',
    component: DefMatPlanAssembly,
    meta: { parent: '/sclad' }
  },
  {
    path: '/defmatplan',
    name: 'Дефицит на металлообработку',
    component: DefMatPlan,
    meta: { parent: '/sclad' }
  },
  {
    path: '/ostatokprod',
    name: $tt('views.ostatkiPCBD.title'),
    component: OstatolProdCbDet,
    meta: { parent: '/sclad' }
  },
  {
    path: '/ostatolmat',
    name: 'Остаток материалов',
    component: OstatolMat,
    meta: { parent: '/sclad' }
  },
  {
    path: '/movingorder',
    name: 'Перемещение',
    component: MovingOrder,
    meta: { parent: '/sclad' }
  },
  {
    path: '/ordertoway',
    name: 'ordertoway',
    component: OrderToWay,
    meta: { parent: '/sclad', title: 'Заказано/в пути' }
  },
  {
    path: '/issuetopull',
    name: 'Склад: Задачи на отгрузку',
    component: IssueToPull,
    meta: { parent: '/sclad' }
  },
  {
    path: '/completcbed',
    name: 'Комплектация сборок на план',
    component: CompletCbed,
    meta: { parent: '/sclad' }
  },
  {
    path: '/complectizd',
    name: 'Комплектация изделий на план',
    component: CompletIzd,
    meta: { parent: '/sclad' }
  },
  {
    path: '/ordersuppliers',
    name: 'Заказаны у поставщиков ',
    component: OrderSuppliers,
    meta: { parent: '/sclad' }
  },
  {
    path: '/resultwork',
    name: 'Результаты работ ',
    component: ResultWork,
    props: route => ({
      userId: route.query.userId
    })
  },
  {
    path: '/library',
    name: 'Библиотека ',
    component: Library
  },
  {
    path: '/metalloworking',
    name: 'Металлообработка',
    component: Metalloworking,
    meta: { parent: '/production' }
  },
  {
    path: '/assembly',
    name: 'Сборка',
    component: Assembly,
    meta: { parent: '/production' }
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
    path: '/deficitcbed',
    name: 'Дефицит сборочных единиц',
    component: DeficitCbed,
    meta: { parent: '/sclad' }
  },
  {
    path: '/deficitizd',
    name: 'deficitizd',
    component: DeficitIzd,
    meta: { parent: '/sclad', title: 'Дефицит продукции' }
  },
  {
    path: '/deficitmaterial',
    name: 'Дефицит материалов',
    component: DeficitMaterial,
    meta: { parent: '/sclad' }
  },
  {
    path: '/deficitdetal',
    name: 'Дефицит деталей',
    component: DefcitDetal,
    meta: { parent: '/sclad' }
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

  {
    path: '/materials/:instance',
    name: 'Материалы',
    component: () => import('@/views/Settings/MaterialsPage.vue'),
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
    path: '/ordercomplit',
    name: 'Отгруженные заказы',
    component: OrderComplite,
    meta: { parent: '/sclad' }
  },
  {
    path: '/metalloworkingsclad',
    name: 'metalloworkingsclad',
    component: MetalloworkingSclad,
    meta: { parent: '/sclad', title: 'Заказ склада на металлообработку' }
  },
  {
    path: '/assemblysclad',
    name: $tt('views.assemblySclad.title'),
    component: AssemblySclad,
    meta: { parent: '/sclad' }
  },
  {
    path: '/revision/:entityType/:entityId',
    name: 'Ревизия',
    component: Revision,
    meta: { parent: '/sclad' }
  },
  {
    path: '/movement-object',
    name: $tt('views.movement.title'),
    component: MovementObject,
    meta: { parent: '/sclad' }
  },

  {
    path: '/production',
    name: 'production',
    component: Production,
    meta: {
      title: 'Производство'
    }
  },
  {
    path: '/sclad',
    name: 'Склад',
    component: Sclad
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
    path: '/production-task',
    name: 'Производственные задания',
    component: ProductionTask,
    meta: { parent: '/production' }
  },
  {
    path: '/create-production-task/:productionType',
    name: 'Создание производственного задания',
    component: CreateProductionTask,
    props: true,
    meta: { parent: '/production-task' }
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
