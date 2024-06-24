import { ModuleInclude } from '@/lib/enum';

export class GetOneCbedDto {
  id: number;
  modelsInclude?: ModuleInclude[] = [];
}
