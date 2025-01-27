import { ModuleInclude } from '@sep-erp-server/zod-shared';

export class GetOneCbedDto {
  id: number;
  modelsInclude?: ModuleInclude[] = [];
}

export class GetRemainsCbedDto {
  page: number;
  searchString: number;
  listCbedIds: number[];
}

export class GetIncludeCbedDto {
  id: number;
  includes?: string[] = [];
  isCount = false;
}
