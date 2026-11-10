import { reactive, ref } from 'vue';
import useRackApi from '@/api/rack';
import type { IRackListItem } from '@/api/interface/rack.interface';
import { showMessage } from '@/utils';
import type {
  GetAllRacksDto,
  IPaginationReturnData,
  ModelRack
} from '@pksep/zod-shared';
import type { IRackTable } from '../interfaces/rack-table';

/** Управляет локальной пагинацией и архивированием стеллажей. */
export function useRackTable(): IRackTable {
  const api = useRackApi();
  const allRacks = ref<IRackListItem[]>([]);
  const allRacksCount = ref(0);

  /** Добавляет полученную страницу к текущей таблице. */
  async function getAllRacks(
    data: GetAllRacksDto
  ): Promise<IPaginationReturnData<IRackListItem>> {
    const result = await api.getAllRacks(data);
    if (!result) return null;

    // Очистку перед первой страницей по-прежнему инициирует таблица.
    allRacks.value = allRacks.value.concat(result.rows);
    allRacksCount.value = result.rows.length ? result.count : 0;

    return result;
  }

  /** После серверного архивирования убирает стеллаж из открытого списка. */
  async function banRack(rackId: number): Promise<ModelRack> {
    const result = await api.banRack(rackId);
    if (!result) return null;

    // Уведомление и удаление строки сохраняют прежний порядок.
    showMessage('Успешно', 'Стеллаж успешно перенесён в архив', 's');
    allRacks.value = allRacks.value.filter(rack => rack.id !== rackId);

    return result;
  }

  /** Сбрасывает строки и счётчик перед новой выборкой. */
  function clearRacks(): void {
    // Состояние другого экземпляра таблицы не затрагивается.
    allRacks.value = [];
    allRacksCount.value = 0;
  }

  return reactive({
    allRacks,
    allRacksCount,
    getAllRacks,
    banRack,
    clearRacks
  });
}
