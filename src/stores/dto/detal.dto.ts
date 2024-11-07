import { ModuleInclude } from '@sep-erp-server/zod-shared';

export class GetOneDetalDto {
  id: number;
  modelsInclude?: ModuleInclude[] = [];
}

export class GetRemainsDetalDto {
  page: number;
  searchString: number;
  listDetalIds: number[];
}
