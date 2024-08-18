import { ModuleInclude } from '@/utils/enums/common';

export class GetOneProductDto {
  id: number;
  modelsInclude?: ModuleInclude[] = [];
}

export class GetRemainsProductDto {
  page: number;
  searchString: number;
}
