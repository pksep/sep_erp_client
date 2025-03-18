export type TRoleCategoryKey =
  | 'base'
  | 'settings'
  | 'production'
  | 'sclad'
  | 'others';
export type TRoleCategory = Record<
  TRoleCategoryKey,
  {
    values: string[];
    title: string;
  }
>;
