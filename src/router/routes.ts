// Views
import WorkTable from '@/views/WorkTable/WorkTable';
import settings from '@/views/Settings';
import UsersPage from '@/views/Settings/UsersPage';
import EdizmPage from '@/views/Settings/EdizmPage';
import MaterialsPage from '@/views/Settings/MaterialsPage';
import OperationTehPage from '@/views/Settings/OperationTehPage';
import InstrOsnastPage from '@/views/Settings/InstrOsnastPage';
import BaseOborud from '@/views/Settings/BaseOborud';
import BaseTechInvPage from '@/views/Settings/BaseTechInvPage';
import DiffSklad from '@/views/Settings/DiffSklad';
import UthetWorkTimePage from '@/views/Settings/UthetWorkTimePage';
import RoliUserPage from '@/views/Settings/RoliUserPage';
import DolznUser from '@/views/Settings/DolznUser';
import LibbaryPage from '@/views/Settings/LibbaryPage';
import PriceHorsPage from '@/views/Settings/PriceHorsPage';
import SaveBaseData from '@/views/Settings/SaveBaseData';
import AddEditUser from '@/views/Settings/AddEditUser';
import BaseFile from '@/views/File/BaseFile';
import BaseMaterial from '@/views/Materials/BaseMaterial';
import BaseTools from '@/views/Instrument/BaseTools';
import BaseEquipment from '@/views/Equipment/BaseEquipment';
import BaseDetals from '@/views/Detal/BaseDetals';
import Sclad from '@/views/Sclad/Sclad';
import IssueShipment from '@/views/IssueShipment/IssueShipment';
import Assembly from '@/views/Assembly/Assembly';
import Metalloworking from '@/views/Metalloworking/Metalloworking';
import Library from '@/views/Library/Library';
import ResultWork from '@/views/ResultWork/ResultWork';
import Issues from '@/views/Issues/Issues';
import Actions from '@/views/Settings/Actions';
import Production from '@/views/Production/Production';
import ProductionTask from '@/views/Production/ProductionTask/ProductionTask';
import CreateProductionTask from '@/views/Production/ProductionTask/CreateProductionTask/CreateProductionTask';
import ProductionTaskByUser from '@/views/Production/ProductionTask/TaskByUser';
import ProductionTaskByTOperation from '@/views/Production/ProductionTask/TaskByTOperation';
import SuccessAuthorizationSolidWorks from '@/views/SolidWorks/SuccessAuthorization';
import BaseContacts from '@/views/Contact/BaseContacts';
import BaseCompany from '@/views/Company/BaseCompany';

// Sclad
import DefcitDetal from '@/views/Sclad/DeficitDetal/DeficitDetal';
import DeficitMaterial from '@/views/Sclad/DeficitMaterial/DeficitMaterial';
import DeficitCbed from '@/views/Sclad/DeficitCbed/DeficitCbed';
import DeficitIzd from '@/views/Sclad/DeficitIzd/DeficitIzd';
import OrderSuppliers from '@/views/Sclad/OrderSuppliers/OrderSuppliers';
import CompletCbed from '@/views/Sclad/Complect/CompletCbed/CompletCbed';
import CompletIzd from '@/views/Sclad/Complect/ComplectIzd/ComplectIzd';
import IssueToPull from '@/views/Sclad/IssueToPull/IssueToPull';
import OrderToWay from '@/views/Sclad/OrderToWay/OrderToWay';
import MovingOrder from '@/views/Sclad/MovingOrder/MovingOrder';
import OstatolMat from '@/views/Sclad/OstatkiMat/OstatkiMat';
import OstatolProdCbDet from '@/views/Sclad/OstatkPCBD/OstatkPCBD';
import DefMatPlan from '@/views/Sclad/DefMatPlan/DefMatPlan';
import DefMatPlanAssembly from '@/views/Sclad/DefMatPlanAss/DefMatPlanAss';
import CuttingCircle from '@/views/Sclad/CuttingCircle/CuttingCircle';
import CuttingList from '@/views/Sclad/CuttingList/CuttingList';
import ConsumptionAll from '@/views/Sclad/ConsumptionAll/ConsumptionAll';
import ConsumptionSclad from '@/views/Sclad/ConsumptionSclad/ConsumptionSclad';
import ComingSclad from '@/views/Sclad/ComingToSclad/ComingToSclad';
import ScladTrash from '@/views/Sclad/ScladTrash/ScladTrash';
import OrderComplite from '@/views/Sclad/OrderComplit/OrderComplit';
import MetalloworkingSclad from '@/views/Sclad/MetalloworkingSclad/MetalloworkingSclad';
import AssemblySclad from '@/views/Sclad/AssemblySclad/AssemblySclad';
import ComplectMetall from '@/views/Sclad/ComplectMetall/ComplectMetall';
import Complectkit from '@/views/Sclad/Complect/ComplectKit/ComplectKit';
import Revision from '@/views/Sclad/Revision/Revision';
import MovementObject from '@/views/Sclad/MovementObject/MovementObject';
import Rack from '@/views/Sclad/Racks/Rack';
import EditRack from '@/views/Sclad/Racks/EditRack';
import CreateRack from '@/views/Sclad/Racks/CreateRack';
import BaseInventary from '@/views/Inventary/BaseInventary';
import BaseInventaryAdd from '@/views/Inventary/BaseInventaryAdd';
import BaseInventaryEdit from '@/views/Inventary/BaseInventaryEdit';
import Archive from '@/views/Archive/Archive';
import OparationDetalMetalloworking from '@/views/Metalloworking/OperationMetall';
import AddMaterialBase from '@/views/Materials/BaseMaterialAdd';
import EditMaterialBase from '@/views/Materials/BaseMaterialEdit';
import AddBaseInstrument from '@/views/Instrument/BaseInstrumentAdd';
import EditBaseInstrument from '@/views/Instrument/BaseInstrumentEdit';
import AddBaseEquipment from '@/views/Equipment/BaseEquipmentAdd';
import EditBaseEquipment from '@/views/Equipment/BaseEquipmentEdit';
import AddDetal from '@/views/Detal/AddDetal';
import EditDetal from '@/views/Detal/EditDetal';
import CreateCbEd from '@/views/Cbed/CreateCbed';
import EditCbEd from '@/views/Cbed/EditCbed';
import CreateProduct from '@/views/Product/CreateProduct';
import EditProduct from '@/views/Product/EditProduct';
import OparationDetalAssembly from '@/views/Assembly/OperationAssemble';
import NotFound from '@/views/UI/NotFound';
import AddOrder from '@/views/IssueShipment/AddOrder';

/**
 * Объект со всеми роутами
 * значения name/path должны быть уникальны, иначе будет кидать на страницу "NotFound"
 */
export const routes = [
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
    name: 'Операции Металлообработки',
    component: OparationDetalMetalloworking,
    props: true
  },
  {
    path: '/assembly/operation-assemble/:operation/:name_operation',
    name: 'Операции сборки',
    component: OparationDetalAssembly,
    props: true
  },
  {
    path: '/scladtrash',
    name: 'Склад отходов',
    component: ScladTrash
  },
  {
    path: '/comingsclad',
    name: 'Приход на склад',
    component: ComingSclad
  },
  {
    path: '/consumptionsclad',
    name: 'Расход склада',
    component: ConsumptionSclad
  },
  {
    path: '/consumptionall',
    name: 'Расход всего',
    component: ConsumptionAll
  },
  {
    path: '/racks/create',
    name: 'Создать стеллаж',
    component: CreateRack
  },
  {
    path: '/racks/edit/:id',
    name: 'Редактировать стеллаж',
    component: EditRack
  },
  {
    path: '/racks',
    name: 'Стеллаж',
    component: Rack
  },
  {
    path: '/cuttinglist',
    name: 'Резка листа',
    component: CuttingList
  },
  {
    path: '/complectmetall',
    name: 'Комплектация Металлообработки',
    component: ComplectMetall
  },
  {
    path: '/complect_kit/:assembly_id',
    name: 'Скомплектованные наборы',
    component: Complectkit,
    props: true
  },
  {
    path: '/cuttingcircle',
    name: 'Резка круга',
    component: CuttingCircle
  },
  {
    path: '/defmatplanass',
    name: 'Дефицит на сборку',
    component: DefMatPlanAssembly
  },
  {
    path: '/defmatplan',
    name: 'Дефицит на металлообработку',
    component: DefMatPlan
  },
  {
    path: '/ostatokprod',
    name: 'Остаток продукции',
    component: OstatolProdCbDet
  },
  {
    path: '/ostatolmat',
    name: 'Остаток материалов',
    component: OstatolMat
  },
  {
    path: '/movingorder',
    name: 'Перемещение',
    component: MovingOrder
  },
  {
    path: '/ordertoway',
    name: 'Заказано / в пути',
    component: OrderToWay
  },
  {
    path: '/issuetopull',
    name: 'Склад Задачи на отгрузку',
    component: IssueToPull
  },
  {
    path: '/completcbed',
    name: 'Комплектация сборок ',
    component: CompletCbed
  },
  {
    path: '/complectizd',
    name: 'Комплектация изделий ',
    component: CompletIzd
  },
  {
    path: '/ordersuppliers',
    name: 'Заказы у поставщиков ',
    component: OrderSuppliers
  },
  {
    path: '/issues',
    name: 'Задачи ',
    component: Issues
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
    path: '/metalloworking',
    name: 'Металлообработка',
    component: Metalloworking
  },
  {
    path: '/assembly',
    name: 'Сборка',
    component: Assembly
  },
  {
    path: '/addorder/:edit/:parent/:id/',
    name: 'Редактирование заказа',
    component: AddOrder,
    props: true,
    meta: { parent: '/issueshipment' },
    beforeEnter: (to, from, next) => {
      to.name = `${to.params.edit === 'true' ? 'Редактирование' : 'Создание'} заказа`;
      next();
    }
  },
  {
    path: '/issueshipment',
    name: 'Задачи на отгрузку',
    component: IssueShipment
  },
  {
    path: '/deficitcbed',
    name: 'Дефицит сборок',
    component: DeficitCbed
  },
  {
    path: '/deficitizd',
    name: 'Дефицит Изделий',
    component: DeficitIzd
  },
  {
    path: '/deficitmaterial',
    name: 'Дефицит материалов',
    component: DeficitMaterial
  },
  {
    path: '/deficitdetal',
    name: 'Дефицит деталей',
    component: DefcitDetal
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
    path: '/sclad',
    name: 'Склад',
    component: Sclad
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
    path: '/',
    name: 'Главная',
    component: WorkTable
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
  {
    path: '/settings',
    name: 'Настройки',
    component: settings
  },
  {
    path: '/employee/:action/:id',
    name: 'Добавить Пользователя',
    component: AddEditUser,
    props: true
  },
  {
    path: '/employee',
    name: 'Пользователи',
    component: UsersPage
  },
  {
    path: '/edizm',
    name: 'Единицы измерений',
    component: EdizmPage
  },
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
    path: '/opertechproc',
    name: 'Типы Операций',
    component: OperationTehPage
  },
  {
    path: '/instrosn',
    name: 'Инструмент и Оснастка',
    component: InstrOsnastPage,
    meta: {
      title: 'База инструмента и оснатски'
    }
  },
  {
    path: '/baseoborud',
    name: 'Оборудование',
    component: BaseOborud,
    meta: {
      title: 'База оборудования'
    }
  },
  {
    path: '/basetech',
    name: 'База непроизводственной техники и инвентаря',
    component: BaseTechInvPage
  },
  {
    path: '/diffsklad',
    name: 'Дефицит',
    component: DiffSklad
  },
  {
    path: '/uthetwtime',
    name: 'Учет Времени',
    component: UthetWorkTimePage
  },
  {
    path: '/rolesuser',
    name: 'Роли',
    component: RoliUserPage
  },
  {
    path: '/dolznuser',
    name: 'Должности',
    component: DolznUser
  },
  {
    path: '/libbarysetting',
    name: 'Библиотека',
    component: LibbaryPage
  },
  {
    path: '/pricehors',
    name: 'Стоимость норма-часа',
    component: PriceHorsPage
  },
  {
    path: '/savebasedata',
    name: 'База Данных',
    component: SaveBaseData
  },
  {
    path: '/ordercomplit',
    name: 'Отгруженные заказы',
    component: OrderComplite
  },
  {
    path: '/metalloworkingsclad',
    name: 'Металлообработка склад',
    component: MetalloworkingSclad
  },
  {
    path: '/assemblysclad',
    name: 'Сборка склад',
    component: AssemblySclad
  },
  {
    path: '/revision/:entityType/:entityId',
    name: 'Ревизия',
    component: Revision
  },
  {
    path: '/movement-object',
    name: 'Движение Изд, СБ, Д',
    component: MovementObject
  },
  {
    path: '/actions',
    name: 'Действия пользователей',
    component: Actions
  },
  {
    path: '/production',
    name: 'Производство',
    component: Production
  },
  {
    path: '/online-board/:userIdByProductionTask?',
    name: 'Онлайн табло',
    component: () => import('@/views/OnlineBoard/OnlineBoard'),
    props: true
  },
  {
    path: '/production-task',
    name: 'Производственные задания',
    component: ProductionTask
  },
  {
    path: '/create-production-task',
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
    path: '/task-by-toperation',
    name: 'Производственные задания по операции',
    component: ProductionTaskByTOperation
  },
  {
    path: '/solidworks-oidc',
    name: 'SolidWorks Синхронизация',
    component: SuccessAuthorizationSolidWorks
  },
  {
    path: '/:catchAll(.*)',
    name: 'Страница не найдена',
    component: NotFound
  }
];
