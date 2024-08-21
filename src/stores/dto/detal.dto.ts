import { ModuleInclude } from '@/utils/enums/common';

export class GetOneDetalDto {
  id: number;
  modelsInclude?: ModuleInclude[] = [];
}

export class GetRemainsDetalDto {
  page: number;
  searchString: number;
  listDetalIds: number[];
}
