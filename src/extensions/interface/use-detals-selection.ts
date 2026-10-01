import type {
  EntityCommonSpecificationArray,
  EntityTypes,
  ModelCbed,
  ModelDetal,
  ModelProduct
} from '@pksep/zod-shared';

export type TDetalsSelectionStatus = 'active' | 'passive';

export interface IUseDetalsSelectionOptions {
  useLoadedRows?: boolean;
}

export type TSelectedDetalsEntity =
  | (ModelDetal & { type: EntityTypes })
  | (ModelCbed & { type: EntityTypes })
  | (ModelProduct & { type: EntityTypes });

export interface IDetalsSelectionState {
  status: {
    product: TDetalsSelectionStatus | null;
    cbed: TDetalsSelectionStatus | null;
    detal: TDetalsSelectionStatus | null;
  };
  parametrs: {
    cbed: number | null;
    detal: number | null;
    product: number | null;
  };
  showModal: {
    cbed: boolean;
    product: boolean;
    detal: boolean;
  };
  selected: TSelectedDetalsEntity | null;
  isDisabled: boolean;
  oneProductListDetal: EntityCommonSpecificationArray;
  oneProductListCbed: EntityCommonSpecificationArray;
}

export interface IUseDetalsSelectionResult {
  state: IDetalsSelectionState;
  setDetals(detal: ModelDetal): Promise<void>;
  setCbed(cbed: ModelCbed): Promise<void | false>;
  setProduct(product: ModelProduct): Promise<void | false>;
  handleModalCbed(cbed: Pick<ModelCbed, 'id'>): false | void;
  handleModalProduct(product: Pick<ModelProduct, 'id'>): false | void;
  handleModalDetal(detal: Pick<ModelDetal, 'id'>): false | void;
  closeModal(type: EntityTypes): void;
}
