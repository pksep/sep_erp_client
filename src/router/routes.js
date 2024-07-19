// Views
import WorkTable from '@/views/sidebar/WorkTable';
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
import BaseFile from '@/views/sidebar/BaseFile';
import BaseMaterial from '@/views/sidebar/BaseMaterial';
import BaseBuyer from '@/views/sidebar/BaseBuyer';
import BaseProvider from '@/views/sidebar/BaseProvider';
import BaseTools from '@/views/sidebar/BaseTools';
import BaseEquipment from '@/views/sidebar/BaseEquipment';
import BaseDetals from '@/views/sidebar/BaseDetals';
import Sclad from '@/views/sidebar/Sclad';
import BaseCbEd from '@/views/sidebar/BaseCbEd';
import Product from '@/views/sidebar/Product';
import IssueShipment from '@/views/sidebar/IssueShipment';
import Assembly from '@/views/sidebar/Assembly';
import Metalloworking from '@/views/sidebar/Metalloworking';
import Library from '@/views/sidebar/Library';
import ResultWork from '@/views/sidebar/ResultWork';
import Issues from '@/views/sidebar/Issues';
import BaseInventary from '@/views/sidebar/BaseInventary';
import Archive from '@/views/sidebar/Archive';
import Actions from '@/views/Settings/Actions';
import Production from '@/views/Production/Production';
import ProductionTask from '@/views/Production/ProductionTask/ProductionTask';
import CreateProductionTask from '@/views/Production/ProductionTask/CreateProductionTask/CreateProductionTask';
import ProductionTaskByUser from '@/views/Production/ProductionTask/TaskByUser';
import SuccessAuthorizationSolidWorks from '@/views/SolidWorks/SuccessAuthorization.vue';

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
import OrderToWay from '@/components/Sclad/OrderToWay/OrderToWay';
import MovingOrder from '@/components/Sclad/MovingOrder/MovingOrder';
import OstatolMat from '@/components/Sclad/OstatkiMat/OstatkiMat';
import OstatolProdCbDet from '@/components/Sclad/OstatkPCBD/OstatkPCBD';
import DefMatPlan from '@/components/Sclad/DefMatPlan/DefMatPlan';
import DefMatPlanAssembly from '@/components/Sclad/DefMatPlanAss/DefMatPlanAss';
import CuttingCircle from '@/components/Sclad/CuttingCircle/CuttingCircle';
import CuttingList from '@/components/Sclad/CuttingList/CuttingList';
import ConsumptionAll from '@/components/Sclad/ConsumptionAll/ConsumptionAll';
import ConsumptionSclad from '@/components/Sclad/ConsumptionSclad/ConsumptionSclad';
import ComingSclad from '@/components/Sclad/ComingToSclad/ComingToSclad';
import ScladTrash from '@/components/Sclad/ScladTrash/ScladTrash';
import OrderComplite from '@/components/Sclad/OrderComplit/OrderComplit';
import MetalloworkingSclad from '@/components/Sclad/MetalloworkingSclad/MetalloworkingSclad';
import AssemblySclad from '@/components/Sclad/AssemblySclad/AssemblySclad';
import ComplectMetall from '@/components/Sclad/ComplectMetall/ComplectMetall';
import Complectkit from '@/components/Sclad/Complect/ComplectKit/ComplectKit';
import Revision from '@/components/Sclad/Revision/Revision';
import MovementObject from '@/components/Sclad/MovementObject/MovementObject';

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
    path: '/revision',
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
    path: '/online-board',
    name: 'Онлайн табло',
    component: () => import('@/views/Production/OnlineBoard/OnlineBoard.vue')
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
