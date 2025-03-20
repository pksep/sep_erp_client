import { IUser } from '@/stores/interfaces/users';

export interface ITypeOperation {
  id: number;
  name: string;
  preTime: boolean;
  helperTime: boolean;
  MainTime: boolean;
  cpu: boolean;
  square: boolean;
  list: boolean;
  ban: boolean;
  users: IUser[];
}
