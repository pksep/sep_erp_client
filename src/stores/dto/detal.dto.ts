import { ModuleInclude } from '@/lib/enum';

export class GetOneDetalDto {
  id: number;
  modelsInclude?: ModuleInclude[] = [];
}
