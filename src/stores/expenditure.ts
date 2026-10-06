import useExpenditureApi from '@/api/expenditure';
import type {
  GetExpenditureRequestDto,
  IResponseRowsPagination,
  ModelExpenditureConsumption
} from '@pksep/zod-shared';
import { defineStore } from 'pinia';

const expenditureApi = useExpenditureApi();

export const useExpenditureStore = defineStore('expenditure', {
  state: () => ({
    _expenditures: [] as ModelExpenditureConsumption[],
    _expendituresCount: 0
  }),
  getters: {
    getExpenditures: state => state._expenditures,
    getExpendituresCount: state => state._expendituresCount
  },
  actions: {
    /** Загружает страницу расходов и добавляет её к текущему списку. */
    async fetchGetExpenditures(
      data: GetExpenditureRequestDto
    ): Promise<IResponseRowsPagination<ModelExpenditureConsumption>> {
      // Сервер возвращает готовую страницу с итоговым количеством.
      const res = await expenditureApi.fetchGetExpenditures(data);

      this.pushExpenditures(res);

      return res;
    },

    /** Добавляет строки страницы и сохраняет общее количество расходов. */
    pushExpenditures(
      result: IResponseRowsPagination<ModelExpenditureConsumption>
    ): void {
      // Последующие страницы остаются после уже загруженных строк.
      this._expenditures.push(...result.rows);

      this._expendituresCount = result.count;
    },

    /** Очищает список расходов прежним способом. */
    clearExpenditures(): void {
      // Сохраняем существующий порядок сброса состояния.
      this._expenditures = [];
      this.__expendituresCount = [];
    }
  }
});
