export interface LocalDevelopmentAuth {
  id: number;
  tabel: string;
  login: string;
  role: { id: number; name: string; [key: string]: unknown };
  token: string;
  [key: string]: unknown;
}

export interface LocalDevelopmentLocation {
  protocol: string;
  hostname: string;
}

export type LocalDevelopmentFetch = (
  input: RequestInfo | URL,
  init?: RequestInit
) => Promise<Response>;
