import type { IDataTestidProp } from '@/utils/types/types';

export interface ILoginFormProps extends IDataTestidProp {
  loginBlocked?: boolean;
}

export interface ILoginData extends IProfile {
  password: string | null;
  logins: string[];
  profiles: IProfile[];
  tabels: string[];
}

export interface IProfile {
  id?: number;
  login: string;
  tabel: string;
}

export interface ILoginPayload {
  id: number;
  tabel: string;
  login?: string;
  password: string;
  saveSession: boolean;
}
