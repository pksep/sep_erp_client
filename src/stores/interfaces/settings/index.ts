import { IAttrFilesReturn } from '@sep-erp-server/zod-shared';

export interface IAttrFile extends Omit<IAttrFilesReturn, 'date'> {
  date: string;
}
