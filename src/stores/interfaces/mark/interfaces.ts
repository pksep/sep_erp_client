import { IDataBaseEntity } from '@/utils/types/types';
import {
  ModelAssemble,
  ModelEquipment,
  ModelMarks,
  ModelMetaloworking,
  ModelOperation,
  ModelUser
} from '@sep-erp-server/zod-shared';
import { ActionEntityTypes } from '@sep-erp-server/zod-shared';

export interface IMarkResult extends IDataBaseEntity, ModelMarks {
  assemble?: Pick<ModelAssemble, 'id' | 'number_order'>;
  metalloworking?: Pick<ModelMetaloworking, 'id' | 'number_order'>;
  operation?: Pick<ModelOperation, 'id' | 'description' | 'full_name'>;
  user?: Pick<ModelUser, 'id' | 'tabel' | 'login'>;
  entity?: Pick<ModelEquipment, 'id' | 'name' | 'description'> & {
    ava: {
      path: string;
      alt: string;
    };
  };
  entityType?: ActionEntityTypes;
}
