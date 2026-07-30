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
