import { IFile } from '@/stores/interfaces/files';
import { IRole } from '@/stores/interfaces/roles/interface';

export interface IUserAdditionalInformation {
  infoName: string;
  text: string;
}

export interface IUser {
  id: number;
  login: string;
  tabel: string;
  initial: string;
  role?: IRole;
  image?: string;
  ban: boolean;
  session_id?: number;
}
export type TCroppedUser = Pick<IUser, 'id' | 'tabel' | 'login'>;

export interface IFullUser extends IUser {
  remote_work: boolean;
  dateWork: string;
  dateUnWork: string;
  birthday: string;
  adress: string;
  adressProps: string;
  phone: string;
  haracteristic: string;
  primetch: string;
  email: string;
  banReason: string | null;
  last_online?: string;
  rolesId: number;
  createdAt: string;
  updatedAt: string;
  telegramLink: string;
  additionalInformation: IUserAdditionalInformation[];
}
export interface IUserData extends IFullUser {
  documents: IFile[];
}

export interface IPaginationUsers {
  count: number;
  rows: IUser[] | IFullUser[];
}
