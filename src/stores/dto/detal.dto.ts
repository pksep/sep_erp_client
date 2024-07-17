import { ModuleInclude } from '@/lib/enum';

export class GetOneDetalDto {
  id: number;
  modelsInclude?: ModuleInclude[] = [];
}

export class GetRemainsDetalDto {
  page: number;
  searchString: number;
  listDetalIds: number[];
}
