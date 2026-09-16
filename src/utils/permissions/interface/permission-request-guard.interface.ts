/** Унифицированный результат fetch-обёрток календаря и проектов. */
export interface IPermissionAwareApiResult<T> {
  ok: boolean;
  status: number;
  data: T;
}
