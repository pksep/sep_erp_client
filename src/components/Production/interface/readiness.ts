import type {
  ModelProductionOperationPos,
  ModelProductionTaskAssembly,
  ModelProductionTaskMetalloworking,
  ProductionTaskWorkingPositionZodType,
  StockOrderType
} from '@pksep/zod-shared';
import type { IProductionTaskPosition } from './index';

export type ProductionTaskModalPosition =
  ProductionTaskWorkingPositionZodType & {
    ProductionTaskAssembly?: ModelProductionTaskAssembly;
    ProductionTaskMetalloworking?: ModelProductionTaskMetalloworking;
  };

export type ProductionTaskModalOperation = ModelProductionOperationPos & {
  maxAvailable?: number;
  countByProductionTask?: number;
};

export interface ProductionTaskModalTable {
  getTableItem: (
    item: ProductionTaskModalPosition,
    stockOrderType: StockOrderType,
    productionOperationPos?: ProductionTaskModalOperation
  ) => IProductionTaskPosition;
}
