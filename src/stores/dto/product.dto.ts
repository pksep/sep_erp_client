import { ModuleInclude } from '@sep-erp-server/zod-shared';

export class GetOneProductDto {
  id: number;
  modelsInclude?: ModuleInclude[] = [];
}

export class GetRemainsProductDto {
  page: number;
  searchString: number;
}

export class GetIncludeProductDto {
  id: number;
  includes?: string[] = [];
}
