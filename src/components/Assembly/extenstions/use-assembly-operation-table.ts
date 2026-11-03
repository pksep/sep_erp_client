import { ref } from 'vue';
import {
  precentWorksAsOperation,
  returnKolvoCreateWorking,
  sortProductionItems
} from '@pksep/zod-shared';
import type {
  GetAssembleByOperationPaginationDtoZodType,
  IPaginationReturnData,
  ModelAssemble,
  ModelMarks
} from '@pksep/zod-shared';
import useAssemble from '@/api/assemble';
import type { IAssemblyOperationRow } from '@/api/interface/assemble.interface';
import type { IAssemblyOperationTable } from './interface/assembly-operation-table';

/** Хранит строки только одного экземпляра таблицы сборочных операций. */
export function useAssemblyOperationTable(): IAssemblyOperationTable {
  const api = useAssemble();
  const rows = ref<IAssemblyOperationRow[]>([]);
  const count = ref(0);
  let revision = 0;

  /** Загружает очередную страницу с прежней сортировкой строк сборки. */
  async function loadPage(
    data: GetAssembleByOperationPaginationDtoZodType
  ): Promise<IPaginationReturnData<IAssemblyOperationRow> | null> {
    const requestRevision = revision;
    const result = await api.fetchAssembleTypeOperationPagination(data);

    // Сброс таблицы не позволяет прежнему запросу вернуть старые строки.
    if (requestRevision !== revision || !result) return null;

    rows.value = sortProductionItems<IAssemblyOperationRow>({
      itemToSort: rows.value.concat(result.rows),
      shipmentPath: [['shipment']],
      entityPath: [['entity']]
    });
    count.value = result.rows.length ? result.count : 0;

    return result;
  }

  /** Очищает строки и счётчик только этой таблицы. */
  function clear(): void {
    // Инвалидируем загрузки, начатые до смены фильтров или закрытия таблицы.
    revision += 1;
    rows.value = [];
    count.value = 0;
  }

  /** Применяет изменения техпроцесса, сохраняя загруженные наборы сборки. */
  function updateProcess(newAssembly: ModelAssemble): void {
    const assembly = rows.value.find(item => item.id === newAssembly.id);
    if (!assembly) return;

    const kits = assembly.assembly_kits?.slice(0);
    Object.assign(assembly, newAssembly);
    // Расчёты процента и выполненного количества остаются в общих утилитах.
    assembly.precentCreated = precentWorksAsOperation(newAssembly);
    assembly.assembly_kits = kits;

    if (assembly.current) {
      const operation = newAssembly.tech_process?.operations.find(
        item => item.id === assembly.current.id
      );

      if (operation) {
        assembly.current = {
          ...operation,
          countCreated: returnKolvoCreateWorking(operation.marks, false)
        };
      }
    }
  }

  /** Заменяет изменённую отметку и пересчитывает выполненное количество. */
  function updateMark(mark: ModelMarks): void {
    // Сохраняем обновление всех строк с той же сборкой, как в прежнем store.
    rows.value = rows.value.map(assembly => {
      if (assembly.id !== mark.assemble_id || !assembly.current)
        return assembly;

      const marks = assembly.current.marks.map(item =>
        item.id === mark.id ? mark : item
      );

      return {
        ...assembly,
        current: {
          ...assembly.current,
          marks,
          countCreated: returnKolvoCreateWorking(marks, false)
        }
      };
    });
  }

  /** Добавляет подтверждённую сервером отметку в строки текущей сборки. */
  function addMark(mark: ModelMarks): void {
    // Сохраняем прежний способ увеличения количества при добавлении отметки.
    for (const assembly of rows.value) {
      if (assembly.id !== mark.assemble_id || !assembly.current) continue;

      assembly.current.countCreated += mark.kol;
      assembly.current.marks.push(mark);
    }
  }

  return { rows, count, loadPage, clear, updateProcess, updateMark, addMark };
}
