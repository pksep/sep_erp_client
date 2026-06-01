import { IzdType } from '@pksep/zod-shared';

export interface IResponseTaskByOperation {
  createTime: number;
  equipment: {
    id: number;
    name: string;
  };
  id: number;
  mainTime: number;
  name: string;
  ordered: number;
  orderedByTask: 0;
  prevcalculatedCreateTime: string;
  productionTaskId: number;
  startTime: string;
  techProcessIds: number;
  type: IzdType;
  user: {
    id: number;
    login: string;
  };
}

export interface IMaterialMeasurementCoefficientRestrictionsInfo {
  materialId: number;
  hasRemains: boolean;
  hasOrders: boolean;
  hasParentsInProduction: boolean;
  canChangeMeasurementCoefficient: boolean;
}
