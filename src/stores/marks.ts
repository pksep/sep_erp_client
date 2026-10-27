import useMarks from '@/api/marks';
import type {
  IMarkByIdResponse,
  IMarkResultsPage
} from '@/api/interface/marks.interface';
import { defineStore } from 'pinia';
import {
  CreateMarkDto,
  GetMarkForModalDto,
  GetMarkForOperationType,
  GetResultWorkingPaginationDto,
  IPaginationReturnData,
  ModelMarks,
  QueueStatusEnum,
  UpdateMarkDto
} from '@pksep/zod-shared';
import { showMessage } from '@/utils';
import serverApi from '@/utils/api/server-api';
import { BadRequestError } from '@pksep/reqi';

const marksApi = useMarks();

export const useMarkStore = defineStore('mark', {
  state: () => ({
    _marks: [] as ModelMarks[],
    _marksCount: 0
  }),
  getters: {
    getMarks: state => state._marks,
    getMarksCount: state => state._marksCount
  },
  actions: {
    /**
     * Возвращает объект данных,
     * необходимых для работы модального окна добавления отметки о выполнении
     */
    async fetchGetDataModelMarkObject(
      data: GetMarkForModalDto
    ): Promise<GetMarkForOperationType | false> {
      // Запрашиваем данные модалки через существующий API-метод.
      const res = await marksApi.fetchGetDataModelMarkObject(data);

      // Сохраняем прежний false при отсутствии ответа.
      return res ? res : false;
    },
    /** Получает страницу работ и сохраняет её в списке store. */
    async fetchResultWorkMarks(
      data: GetResultWorkingPaginationDto
    ): Promise<IMarkResultsPage | null> {
      // Используем тот же API-метод, что и таблица результатов работ.
      const res = await marksApi.fetchResultWorkMarks(data);

      // Сохраняем прежний выбор между заменой и добавлением страницы.
      if (data.page === 0) {
        this.setMarksPagination(res);
      } else {
        this.addMarksPagination(res);
      }

      // Передаём ответ вызывающему коду.
      return res;
    },

    async fetchCreateMarks(
      data: CreateMarkDto & { date_build: Date }
    ): Promise<ModelMarks> {
      const res = await serverApi.post('/marks/mark', data, {
        parsed: true
      });

      if (!res) return null;

      if (res.status === QueueStatusEnum.completed) {
        showMessage('', 'Отметка успешно создана', 's');
        return res?.data;
      } else {
        const error = new BadRequestError(
          res.message || 'Произошла ошибка при создании отметки'
        );

        throw error;
      }
    },
    /** Загружает отметку по id с указанным режимом архива. */
    async fetchOneMark(
      id: number,
      isIncludeBan = false
    ): Promise<IMarkByIdResponse | null> {
      // Получаем модель через существующий API-метод.
      const res = await marksApi.fetchOneMark(id, isIncludeBan);

      if (!res) return null;

      // Возвращаем модель без преобразования.
      return res;
    },
    /** Обновляет отметку и обрабатывает статус ответа очереди. */
    async fetchUpdateMarks(data: UpdateMarkDto): Promise<ModelMarks | null> {
      // Передаём DTO существующему API-методу обновления.
      const res = await marksApi.fetchUpdateMarks(data);

      if (!res) return null;

      // Успех очереди подтверждаем прежним уведомлением.
      if (res.status === QueueStatusEnum.completed) {
        showMessage('', 'Отметка успешно обновлена', 's');
        return res?.data;
      } else {
        // При ином статусе сохраняем прежнее сообщение об ошибке.
        showMessage('', 'Произошла ошибка при обновлении отметки', 'e');
        return null;
      }
    },
    /** Архивирует отметку и возвращает модель вызывающему компоненту. */
    async fetchBanMarks(id: number): Promise<ModelMarks | null> {
      // Вызываем существующий API-метод архивирования.
      const res = await marksApi.fetchBanMarks(id);

      // Сохраняем прежний null при отсутствии ответа.
      if (res) return res;
      return null;
    },
    clearMarksData() {
      this._marks = [];
      this._marksCount = 0;
    },

    addMarksPagination(result: IPaginationReturnData<ModelMarks>): void {
      this._marks = this._marks.concat(result.rows);
      this._marksCount = result.rows.length ? result.count : 0;
    },
    setMarksPagination(result: IPaginationReturnData<ModelMarks>): void {
      this._marks = result.rows;
      this._marksCount = result.count;
    }
  }
});
