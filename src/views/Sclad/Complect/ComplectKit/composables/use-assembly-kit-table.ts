import { ref } from 'vue';
import type {
  AssembleKitPaginateDtoZodType,
  ModelAssembleKit,
  ModelComment
} from '@pksep/zod-shared';
import useAssemble from '@/api/assemble';
import type { IAssemblyKitRow } from '@/api/interface/assemble.interface';
import type { IAssemblyKitTable } from './interface/assembly-kit-table';

/** Хранит строки и изменения только одного экземпляра таблицы комплектов. */
export function useAssemblyKitTable(): IAssemblyKitTable {
  const api = useAssemble();
  const rows = ref<IAssemblyKitRow[]>([]);
  const count = ref(0);
  let revision = 0;

  /** Добавляет страницу сборок с наборами без повторения уже загруженных сборок. */
  async function loadPage(data: AssembleKitPaginateDtoZodType): Promise<void> {
    const requestRevision = revision;
    const result = await api.fetchAssembleKitPagination(data);

    // Ответ прежнего фильтра не должен заполнять очищенную таблицу.
    if (requestRevision !== revision || !result) return;

    count.value = result.rows.length ? result.count : rows.value.length;
    const addedRows: IAssemblyKitRow[] = [];

    for (const assembly of result.rows) {
      // Сохраняем подготовку техпроцесса и правило уникальности прежнего списка.
      assembly.tech_process = assembly.cbed?.techProcesses || [];
      if (rows.value.some(item => item.id === assembly.id)) continue;

      addedRows.push(assembly);
    }

    rows.value = rows.value.concat(addedRows);
  }

  /** Очищает строки и счётчик только этой таблицы комплектов. */
  function clear(): void {
    // Поздние ответы до сброса больше не применяются к текущему контексту.
    revision += 1;
    rows.value = [];
    count.value = 0;
  }

  /** Заменяет подтверждённый сервером набор внутри соответствующей сборки. */
  function updateKit(updatedKit: ModelAssembleKit): void {
    // Остальные сборки и их наборы сохраняют свои локальные данные.
    for (const assembly of rows.value) {
      if (assembly.id !== updatedKit.assemble_id) continue;

      assembly.assembly_kits = assembly.assembly_kits.map(kit =>
        kit.id === updatedKit.id ? updatedKit : kit
      );
    }
  }

  /** Применяет прежнее локальное изменение после раскомплектации набора. */
  function changeKit(kit: ModelAssembleKit): void {
    // Сохраняем прежнюю обработку строк, связанных с отдельным набором.
    if (kit.ban) {
      rows.value = rows.value.filter(assembly => assembly.kit?.id !== kit.id);
    } else {
      for (const assembly of rows.value) {
        if (assembly.kit?.id === kit.id) {
          assembly.kit.kolvo_collected = kit.kolvo_collected;
        }
      }
    }
  }

  /** Обновляет последний комментарий выбранной сборки в текущей таблице. */
  function updateComment(comment: ModelComment, assemblyId: number): void {
    // Панель комментариев передаёт подтверждённое сервером содержимое.
    for (const assembly of rows.value) {
      if (assembly.id === assemblyId) assembly.comment = comment;
    }
  }

  return { rows, count, loadPage, clear, updateKit, changeKit, updateComment };
}
