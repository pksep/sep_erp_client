/**
 * @todo Нужно правильно типизировать role
 * @date 20.03.2025
 */
export interface IUser {
  id: number;
  login: string;
  tabel: string;
  initial: string;
  role?: any;
  image?: string;
  ban: boolean;
  session_id: number;
}

export interface IFullUser extends IUser {
  remote_work: boolean;
  dateWork: string;
  dateUnWork: string;
  birhday: string;
  adress: string;
  adressProps: string;
  phone: string;
  haracteristic: string;
  primetch: string;
  email: string;
  banReason: string | null;
  last_online: string;
  rolesId: number;
  createdAt: Date;
  UpdatedAt: Date;
}

export interface IPaginationUsers {
  count: number;
  rows: IUser[] | IFullUser[];
}
