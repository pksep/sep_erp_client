import serverApi from '@/utils/api/server-api';
import type { IRackApi, IRackListItem } from '@/api/interface/rack.interface';
import type {
  CreateRackDto,
  GetAllRacksDto,
  IPaginationReturnData,
  ModelRack,
  UpdateCellDto,
  UpdateRackDto
} from '@pksep/zod-shared';

/** Создаёт клиент существующих серверных маршрутов стеллажей. */
const useRackApi = (): IRackApi => {
  /** Создаёт стеллаж и возвращает серверную карточку. */
  const createRack = async (data: CreateRackDto): Promise<ModelRack> => {
    // Передаём исходный DTO серверному сценарию создания.
    const result = await serverApi.post('/rack/', data, { parsed: true });

    return result;
  };

  /** Обновляет размеры и ячейки стеллажа. */
  const updateRack = async (data: UpdateRackDto): Promise<ModelRack> => {
    // Сервер сохраняет изменения и записывает действие пользователя.
    const result = await serverApi.put('/rack/', data, { parsed: true });

    return result;
  };

  /** Удаляет указанные идентификаторы из ячейки. */
  const deleteDataByIds = async (data: UpdateCellDto): Promise<ModelRack> => {
    // sendRequest сохраняет тело DELETE, которое ожидает существующий маршрут.
    const result = await serverApi.sendRequest<ModelRack>('/rack/delete/cell', {
      request: { method: 'DELETE', body: data },
      parsed: true
    });

    // Этот маршрут всегда возвращает карточку стеллажа в JSON.
    if (
      typeof result !== 'object' ||
      result === null ||
      result instanceof Blob ||
      result instanceof FormData
    ) {
      throw new TypeError('Неверный ответ при удалении данных ячейки');
    }

    return result;
  };

  /** Добавляет указанные идентификаторы в ячейку. */
  const addDataToCell = async (data: UpdateCellDto): Promise<ModelRack> => {
    // Передаём прежний DTO добавления без изменения его полей.
    const result = await serverApi.put('/rack/add/cell', data, {
      parsed: true
    });

    return result;
  };

  /** Заменяет данные выбранной ячейки. */
  const updateCell = async (data: UpdateRackDto): Promise<ModelRack> => {
    // Сохраняем публичный контракт вызова и прежнее тело запроса.
    const result = await serverApi.put('/rack/update/cell', data, {
      parsed: true
    });

    return result;
  };

  /** Загружает страницу активных стеллажей. */
  const getAllRacks = async (
    data: GetAllRacksDto
  ): Promise<IPaginationReturnData<IRackListItem>> => {
    // Сервер применяет поиск и пагинацию к тому же DTO.
    const result = await serverApi.post('/rack/pagination', data, {
      parsed: true
    });

    return result;
  };

  /** Загружает стеллаж по идентификатору. */
  const getOneRack = async (id: number): Promise<ModelRack | null> => {
    // Отсутствующая карточка остаётся null, как возвращает сервер.
    const result = await serverApi.get(`/rack/${id}`, { parsed: true });

    return result;
  };

  /** Архивирует стеллаж и возвращает его серверную карточку. */
  const banRack = async (id: number): Promise<ModelRack> => {
    // Сервер выполняет архивирование и запись действия в транзакции.
    const result = await serverApi.delete(`/rack/${id}`, { parsed: true });

    return result;
  };

  // Публикуем существующие операции работы со стеллажами.
  return {
    createRack,
    updateRack,
    deleteDataByIds,
    addDataToCell,
    updateCell,
    getAllRacks,
    getOneRack,
    banRack
  };
};

export default useRackApi;
