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
}

export interface IFullUser extends IUser {
  ban: boolean;
  session_id: number;
  role: any;
}

export interface IPaginationUsers {
  count: number;
  rows: IUser[] | IFullUser[];
}
