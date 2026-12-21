import type { ActionsHistoryQuery } from '@/extensions/actions/interface';
import serverApi from '@/utils/api/server-api';
import type { IActionsApi } from '@/api/interface/actions.interface';
import {
  ActionWithParsedTextType,
  IPaginationReturnData,
  ModelActions
} from '@pksep/zod-shared';

/** Возвращает методы существующих маршрутов истории действий. */
const useActions = (): IActionsApi => {
  /** Возвращает страницу действий по фильтрам и смещению. */
  const fetchActionsByObject = async (
    data: ActionsHistoryQuery
  ): Promise<IPaginationReturnData<ActionWithParsedTextType>> => {
    // Передаём DTO серверному маршруту без ручной сериализации.
    const response = await serverApi.post(`/actions/get-by-params`, data, {
      parsed: true
    });

    // Возвращаем страницу вызывающей таблице.
    return response;
  };

  /** Возвращает действие вместе с дочерней цепочкой. */
  const fetchActionWithChilds = async (id: number): Promise<ModelActions> => {
    // Сервер строит дерево действий и подготавливает текст его узлов.
    const response = await serverApi.get(`/actions-chain/childs/${id}`, {
      parsed: true
    });

    // Передаём дерево вызывающему окну истории.
    return response;
  };

  // Открываем оба маршрута через общий API-слой модуля.
  return {
    fetchActionsByObject,
    fetchActionWithChilds
  };
};

export default useActions;
