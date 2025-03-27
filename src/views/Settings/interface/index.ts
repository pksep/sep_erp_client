import { operationTehCutType } from '@/views/Settings/enum';

export interface IOperationTehOption {
  id: number;
  name: string;
  preparatory: boolean;
  auxiliary: boolean;
  main: boolean;
  CNC: boolean;
  cut: operationTehCutType;
  usersId: number[];
}
