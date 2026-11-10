import type { IRackApi, IRackListItem } from '@/api/interface/rack.interface';

/** Список стеллажей принадлежит одному экземпляру таблицы. */
export interface IRackTable extends Pick<IRackApi, 'getAllRacks' | 'banRack'> {
  allRacks: IRackListItem[];
  allRacksCount: number;
  clearRacks(): void;
}
