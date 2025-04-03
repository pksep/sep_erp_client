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
import BaseBuyer from '@/views/Buyer/BaseBuyer';
import BaseProvider from '@/views/Provider/BaseProvider';
import BaseTools from '@/views/Instrument/BaseTools';
import BaseEquipment from '@/views/Equipment/BaseEquipment';
import BaseDetals from '@/views/Detal/BaseDetals';
import Sclad from '@/views/Sclad/Sclad';
import BaseCbEd from '@/views/Cbed/BaseCbEd';
import Product from '@/views/Product/Product';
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
import SuccessAuthorizationSolidWorks from '@/views/SolidWorks/SuccessAuthorization.vue';

// Sclad
import DefcitDetal from '@/views/Sclad/DeficitDetal/DeficitDetal.vue';
import DeficitMaterial from '@/views/Sclad/DeficitMaterial/DeficitMaterial.vue';
import DeficitCbed from '@/views/Sclad/DeficitCbed/DeficitCbed.vue';
import DeficitIzd from '@/views/Sclad/DeficitIzd/DeficitIzd.vue';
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
import Rack from '@/views/Sclad/Racks/Rack.vue';
import EditRack from '@/views/Sclad/Racks/EditRack';
import CreateRack from '@/views/Sclad/Racks/CreateRack';

import BaseInventary from '@/views/Inventary/BaseInventary';
import BaseInventaryEdit from '@/views/Inventary/AddEdit';
import Archive from '@/views/Archive/Archive.vue';
import OparationDetalMetalloworking from '@/views/Metalloworking/OperationMetall.vue';
import AddMaterialBase from '@/views/Materials/BaseMaterialAdd.vue';
import AddEditBaseProvider from '@/views/Provider/AddEdit.vue';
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
import CreateBuyer from '@/views/Buyer/AddBuyer.vue';
import EditBuyer from '@/views/Buyer/EditBuyer.vue';
import OparationDetalAssembly from '@/views/Assembly/OperationAssemble.vue';
import NotFound from '@/views/UI/NotFound.vue';
import AddOrder from '@/views/IssueShipment/AddOrder.vue';

/**
 * Объект со всеми роутами
 * значения name/path должны быть уникальны, иначе будет кидать на страницу "NotFound"
 */
export const routes = [
  {
    path: '/inventary/:edit/:id',
    name: 'Редактировать Технику|Инвентарь',
    component: BaseInventaryEdit,
    props: true
  },
  {
    path: '/inventary/create/',
    name: 'Создать Технику|Инвентарь',
    component: BaseInventaryEdit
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
    path: '/addorder/:edit/:parent/:id',
    name: 'Добавить Заказ',
    component: AddOrder,
    props: true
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
    path: '/buyer/edit/:id',
    name: 'Редактировать покупателя',
    component: EditBuyer
  },
  {
    path: '/buyer/create',
    name: 'Создать покупателя',
    component: CreateBuyer
  },
  {
    path: '/product/edit/:copy/:id',
    name: 'Обновление Изделия',
    component: EditProduct
  },
  {
    path: '/cbed/edit/:copy/:id',
    name: 'Обновление',
    component: EditCbEd
  },
  {
    path: '/createproduct',
    name: 'Создать изделие',
    component: CreateProduct
  },
  {
    path: '/cbed/create',
    name: 'Создать Сборочную Ед.',
    component: CreateCbEd
  },
  {
    path: '/product',
    name: 'Продукция НПО Автомотив',
    component: Product
  },
  {
    path: '/cbed',
    name: 'Сборочная Еденица',
    component: BaseCbEd
  },
  {
    path: '/sclad',
    name: 'Склад',
    component: Sclad
  },
  {
    path: '/detal/edit/:editAndCopt/:id',
    name: 'Редактировать Деталь',
    component: EditDetal,
    props: true
  },
  {
    path: '/detal/add',
    name: 'Добавить деталь',
    component: AddDetal
  },
  {
    path: '/equipment/edit/:copy/:id',
    name: 'Редактировать/Копировать Оборудование',
    component: EditBaseEquipment,
    props: true
  },
  {
    path: '/equipment/add',
    name: 'Добавить Оборудование',
    component: AddBaseEquipment
  },
  {
    path: '/instrument/edit/:copy/:id',
    name: 'Редактировать инструмент',
    component: EditBaseInstrument,
    props: true
  },
  {
    path: '/instrument/add/:type',
    name: 'Добавить инструмент',
    component: AddBaseInstrument,
    props: true
  },
  {
    path: '/provider/edit/:id',
    name: 'Редактировать Поставщика',
    component: AddEditBaseProvider,
    props: true
  },
  {
    path: '/baseprovider/addedit/:type',
    name: 'Добавить/Редактировать Поставщика',
    component: AddEditBaseProvider,
    props: true
  },
  {
    path: '/',
    name: 'Главная',
    component: WorkTable
  },
  {
    path: '/material/add/:type/:id',
    name: 'Создать/Редактировать',
    component: AddMaterialBase,
    props: true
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
    name: 'База Инструмента',
    component: BaseTools
  },
  {
    path: '/baseprovider',
    name: 'База Поставщиков',
    component: BaseProvider
  },
  {
    path: '/basebuyer',
    name: 'База Покупателей',
    component: BaseBuyer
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
    component: MaterialsPage
  },
  {
    path: '/opertechproc',
    name: 'Типы Операций',
    component: OperationTehPage
  },
  {
    path: '/instrosn',
    name: 'Инструмент и Оснастка',
    component: InstrOsnastPage
  },
  {
    path: '/baseoborud',
    name: 'Оборудование',
    component: BaseOborud
  },
  {
    path: '/basetech',
    name: 'Техника и Инвентарь',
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
