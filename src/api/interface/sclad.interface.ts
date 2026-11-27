import type {
  IzdType,
  RevisionEntityTypes,
  ModelCbed,
  ModelDetal,
  ModelMaterial,
  ModelProduct
} from '@pksep/zod-shared';
import type { ModelRevision } from '@pksep/zod-shared';

/** Складские поля карточки, доступные в мобильной ревизии. */
export interface IRevisionMaterial {
  reserved?: number;
  id: number;
  name: string;
  quantity: number;
  aliases: string[];
  baseUnit: string | null;
  type: string | null;
  subtype: string | null;
  photo: string | null;
  mainPhoto?: string | null;
}

export interface IObjectAdjustment {
  entityType: RevisionEntityTypes;
  entityId: number;
  delta: number;
  requestId: string;
}

/** Дополнительные отображаемые признаки могут отсутствовать в истории. */
export interface IRevisionHistoryRow extends Omit<ModelRevision, 'entity'> {
  entity?: ModelRevision['entity'] & {
    attention?: boolean;
    description?: string;
    photo?: string | null;
  };
  discontinued?: boolean;
}

/** Сервер может вернуть только выбранные поля складской сущности. */
export type TScladEntitySelection<T extends { id?: number | null }> = {
  id: number;
} & Omit<Partial<T>, 'id'>;

/** Параметры запроса комплектации сборки на план. */
export interface IScladAssemblyRequest {
  id: number;
  type_izd: string;
}

/** Списки компонентов, возвращаемые сервером для комплектации. */
export interface IScladAssemblyResponse {
  cbed: TScladEntitySelection<ModelCbed>[];
  detal: TScladEntitySelection<ModelDetal>[];
  materialPok: TScladEntitySelection<ModelMaterial>[];
  material: TScladEntitySelection<ModelMaterial>[];
}

/** Карточка одного из видов складских остатков. */
export type TScladRemainEntity =
  | TScladEntitySelection<ModelCbed>
  | TScladEntitySelection<ModelDetal>
  | TScladEntitySelection<ModelMaterial>
  | TScladEntitySelection<ModelProduct>;

/** Расчёт потребности выбранного родителя по серверному DTO. */
export interface IScladNeedsByParentResponse {
  parent_id: number;
  parent_type: IzdType;
  parent_sclad_order: number;
  needs_by_parent_scald_orders: number;
}
