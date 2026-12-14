import { ActionEntityTypes } from '@pksep/zod-shared';
import type {
  ActionHistoryType,
  CatalogActionType
} from '@/extensions/actions/interface';

export const catalogActionTypes: CatalogActionType[] = [
  'type_equipment',
  'subtype_equipment',
  'type_instrument',
  'subtype_instrument',
  'type_inventary',
  'subtype_inventary'
];

const objectFields = 'Наименование или обозначение';
const orderFields = 'Номер или наименование позиции';

export const actionSearchPlaceholders: Partial<
  Record<ActionHistoryType, string>
> = {
  [ActionEntityTypes.detal]: objectFields,
  [ActionEntityTypes.cbed]: objectFields,
  [ActionEntityTypes.product]: objectFields,
  [ActionEntityTypes.equipment]: 'Наименование или инвентарный номер',
  [ActionEntityTypes.material]: 'Основное или альтернативное наименование',
  [ActionEntityTypes.instrument]: 'Наименование инструмента',
  [ActionEntityTypes.inventary]: 'Наименование инвентаря',
  [ActionEntityTypes.document]: 'Имя файла',
  [ActionEntityTypes.document_folder]: 'Имя папки',
  [ActionEntityTypes.shipment]: 'Номер задачи на отгрузку',
  [ActionEntityTypes.shcomplit]: 'Номер отгрузки',
  [ActionEntityTypes.waybill]: 'Наименование прихода',
  [ActionEntityTypes.deliveries]: 'Номер заказа, счёта или поставщик',
  [ActionEntityTypes.stock_order]: 'Номер заказа',
  [ActionEntityTypes.stock_order_item]: orderFields,
  [ActionEntityTypes.ass]: orderFields,
  [ActionEntityTypes.assembly_kit]: 'Номер комплекта',
  [ActionEntityTypes.metaloworking]: orderFields,
  [ActionEntityTypes.production_task]: 'Номер ПЗ, например 1042.2',
  [ActionEntityTypes.user]: 'ФИО, логин или табельный номер',
  [ActionEntityTypes.issue]: 'Номер или заголовок задачи',
  [ActionEntityTypes.role]: 'Название роли',
  [ActionEntityTypes.type_material]: 'Название типа материала',
  [ActionEntityTypes.subtype_material]: 'Название подтипа материала',
  type_equipment: 'Название типа оборудования',
  subtype_equipment: 'Название подтипа оборудования',
  type_instrument: 'Название типа инструмента',
  subtype_instrument: 'Название подтипа инструмента',
  type_inventary: 'Название типа инвентаря',
  subtype_inventary: 'Название подтипа инвентаря'
};
