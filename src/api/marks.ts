import serverApi from '@/utils/api/server-api';
import {
  GetMarkForModalDto,
  GetMarkForOperationType,
  GetResultWorkingPaginationDto,
  ModelMarks,
  QueueResponseType,
  UpdateMarkDto
} from '@pksep/zod-shared';
import type {
  IMarkByIdResponse,
  IMarkResultsPage,
  IMarksApi,
  TCreateMarkRequest
} from '@/api/interface/marks.interface';

/** Возвращает клиент существующих маршрутов отметок о выполнении. */
const useMarks = (): IMarksApi => {
  /** Получает данные для модального окна добавления отметки. */
  const fetchGetDataModelMarkObject = async (
    data: GetMarkForModalDto
  ): Promise<GetMarkForOperationType> => {
    // Передаём DTO существующему серверному маршруту модального окна.
    const result = await serverApi.post('/marks/marks/operations', data, {
      parsed: true
    });

    // Возвращаем разобранные данные без преобразования.
    return result;
  };

  /** Получает страницу результатов выполненных работ. */
  const fetchResultWorkMarks = async (
    data: GetResultWorkingPaginationDto
  ): Promise<IMarkResultsPage> => {
    // Сервер сам применяет фильтры и номер страницы из DTO.
    const result = await serverApi.post('/marks/resultworks/', data, {
      parsed: true
    });

    // Передаём страницу вызывающей форме или таблице.
    return result;
  };

  /** Получает отметку по id с указанным режимом архива. */
  const fetchOneMark = async (
    id: number,
    isIncludeBan = false
  ): Promise<IMarkByIdResponse> => {
    // Сохраняем оба параметра в пути существующего маршрута.
    const result = await serverApi.get(`/marks/mark/${isIncludeBan}/${id}`, {
      parsed: true
    });

    // Передаём данные отметки вызывающей форме.
    return result;
  };

  /** Отправляет создание отметки в существующую серверную очередь. */
  const fetchCreateMarks = async (
    data: TCreateMarkRequest
  ): Promise<QueueResponseType<ModelMarks>> => {
    // Сохраняем прежний маршрут и тело создания из удалённого store.
    const result = await serverApi.post('/marks/mark', data, {
      parsed: true
    });

    return result;
  };

  /** Отправляет обновление отметки через серверную очередь. */
  const fetchUpdateMarks = async (
    data: UpdateMarkDto
  ): Promise<QueueResponseType<ModelMarks>> => {
    // Передаём DTO маршруту обновления без ручной сериализации.
    const result = await serverApi.put('/marks/mark', data, {
      parsed: true
    });

    // Сохраняем ответ очереди для проверки статуса в вызывающей форме.
    return result;
  };

  /** Архивирует отметку и возвращает серверную модель. */
  const fetchBanMarks = async (id: number): Promise<ModelMarks> => {
    // Вызываем существующий маршрут архивирования отметки.
    const result = await serverApi.delete(`/marks/delete/mark/${id}`, {
      parsed: true
    });

    // Возвращаем модель для события вызывающего компонента.
    return result;
  };

  // Открываем методы маршрутов для форм и таблицы отметок.
  return {
    fetchCreateMarks,
    fetchGetDataModelMarkObject,
    fetchResultWorkMarks,
    fetchOneMark,
    fetchUpdateMarks,
    fetchBanMarks
  };
};

export default useMarks;
