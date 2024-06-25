import { ModuleInclude } from '@/lib/enum';

export class GetOneProductDto {
  id: number;
  modelsInclude?: ModuleInclude[] = [];
}
