import { ModuleInclude } from '@/utils/enum';

export class GetOneCbedDto {
  id: number;
  modelsInclude?: ModuleInclude[] = [];
}
export class GetRemainsCbedDto {
  page: number;
  searchString: number;
  listCbedIds: number[];
}
