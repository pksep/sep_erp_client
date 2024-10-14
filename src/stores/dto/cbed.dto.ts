import { ModuleInclude } from '@/utils/enums/common';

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
}
