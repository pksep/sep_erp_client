import { IDataTestidProp } from '@/utils/types/types';

export interface IAuthorizationFigureProps extends IDataTestidProp {
  logoSrc?: string;
  variant: 'session' | 'login';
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
