import { ModuleInclude } from '@/utils/enum';

export class GetOneProductDto {
  id: number;
  modelsInclude?: ModuleInclude[] = [];
}

export class GetRemainsProductDto {
  page: number;
  searchString: number;
}
