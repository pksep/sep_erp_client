import { IAttrFiles } from '@sep-erp-server/zod-shared';

export interface IAttrFile extends Omit<IAttrFiles, 'date'> {
  date: string;
}
