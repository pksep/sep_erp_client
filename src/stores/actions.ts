import useActions from '@/api/actions';
import { isAbortError, showMessage } from '@/utils';
import { isHttpError } from '@pksep/reqi';
import {
  ActionsByParamDtoZodType,
  ActionWithParsedTextType,
  IActionText,
  IPaginationReturnData,
  ModelActions
} from '@pksep/zod-shared';
import { defineStore } from 'pinia';

const actionsApi = useActions();

/** Сохраняет прежний null-результат старого Reqi при HTTP-ошибке. */
const requestActionsOrNull = async <T>(
  request: Promise<T>
): Promise<T | null> => {
  try {
    // Успешный ответ передаём действию store без преобразования.
    return await request;
  } catch (error: unknown) {
    // Старый Reqi возвращал null при неуспешном HTTP-ответе.
    if (isHttpError(error)) return null;

    // Сетевые ошибки сообщаем пользователю так же, как старый Reqi.
    if (!isAbortError(error)) {
      showMessage('', 'Произошла ошибка при получении данных', 'e');
    }

    // Отмену запроса и сетевые ошибки передаём вызывающему коду.
    throw error;
  }
};

export const useActionsStore = defineStore('actions', {
  state: () => ({
    _actions: [] as (ActionWithParsedTextType & { action: IActionText })[],
    _actionsCount: 0 as number
  }),
  getters: {
    getActions: state => state._actions,
    getActionsCount: state => state._actionsCount
  },
  actions: {
    /** Загружает страницу истории и обновляет список по значению offset. */
    async fetchActionsByObject(
      data: ActionsByParamDtoZodType
    ): Promise<IPaginationReturnData<ActionWithParsedTextType> | null> {
      // Используем уже существующий метод API для страницы истории.
      const res = await requestActionsOrNull(
        actionsApi.fetchActionsByObject(data)
      );

      // При отсутствии ответа сохраняем текущий список.
      if (res) {
        // Первая страница заменяет список, остальные добавляются.
        if (data.offset === 0) {
          this.setActionsPagination(res);
        } else {
          this.addActionsPagination(res);
        }
      }

      // Передаём ответ вызывающему коду без преобразования.
      return res;
    },
    /** Получает цепочку действий по идентификатору выбранного события. */
    async fetchActionWithChilds(id: number): Promise<ModelActions | null> {
      // Получаем дерево через существующий серверный маршрут.
      const res = await requestActionsOrNull(
        actionsApi.fetchActionWithChilds(id)
      );

      // Возвращаем дерево модальному окну без изменения структуры.
      return res;
    },
    addActionsPagination(result: IPaginationReturnData<ModelActions>): void {
      this._actions = this._actions.concat(result.rows);
      this._actionsCount = result.rows.length ? result.count : 0;
    },
    /** Заменяет локальную страницу и количество действий. */
    setActionsPagination(result: IPaginationReturnData<ModelActions>): void {
      // Сохраняем прежний сброс счётчика для пустой страницы.
      this._actions = result.rows;
      this._actionsCount = result.rows.length ? result.count : 0;
    },
    clearAllActions(): void {
      this._actions = [];
      this._actionsCount = 0;
    }
  }
});
