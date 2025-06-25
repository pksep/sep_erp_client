import { useStockOrderStore } from '@/stores/stock-order';
import { showMessage } from '@/utils';
import {
  CreateStockOrderDtoZodType,
  dateToTimestampFormat,
  IzdType,
  ModelStockOrder,
  StockOrderComplectZodType,
  StockOrderDataZodType
} from '@sep-erp-server/zod-shared';

const useStartProduction = () => {
  const stockOrderStore = useStockOrderStore();

  const dateOrder = new Date().toLocaleDateString('ru-RU');

  /**
   * Получаем кол-во заказов
   * @returns
   */
  const getCount = async (): Promise<number> =>
    (await stockOrderStore.fetchStockOrdersCount()) || new Date().getTime();

  /**
   * Получаем номер заказа
   * @returns
   */
  const getNumberOrder = async (): Promise<string> =>
    dateOrder.slice(dateOrder.length - 2) + '-' + ((await getCount()) + 1);

  /**
   * Получаем данные заказа для запуска в производство
   * @param data
   * @returns
   */
  const getWorkersData = async (data: {
    description?: string;
    type: IzdType;
  }): Promise<StockOrderDataZodType> => {
    const workersData: StockOrderDataZodType = {
      description: data.description,
      number_order: await getNumberOrder(),
      type: data.type,
      date_order: dateToTimestampFormat(dateOrder)
    };

    return workersData;
  };

  /**
   * Получаем набор для запроса на запуск в производство элементов
   * @param complects
   * @returns
   */
  const getWorkersComplect = <T extends { myQuantity: number; id: number }>(
    complects: T[]
  ): StockOrderComplectZodType[] => {
    const workersComplects: StockOrderComplectZodType[] = [];

    for (const complect of complects) {
      if (complect.myQuantity < 1) continue;

      const item: StockOrderComplectZodType = {
        my_kolvo: complect.myQuantity,
        object_id: complect.id
      };

      workersComplects.push(item);
    }

    return workersComplects;
  };

  /**
   * Проверяет данные на создание заказа и создает его
   * @param dto
   * @returns
   */
  const startProduction = async (
    dto: CreateStockOrderDtoZodType
  ): Promise<ModelStockOrder | null> => {
    if (!dto.workersComplect.length) {
      showMessage('', 'Комплектация не определена', 'w');
      return null;
    }

    const res = await stockOrderStore.fetchCreateStockOrder(dto);

    if (!res) {
      showMessage('', 'Произошла ошибка...', 'e');
      return null;
    }

    showMessage(
      '',
      `Заказ №${dto.workersData.number_order} отправлен в производство`,
      's'
    );

    return res;
  };

  return {
    getCount,
    getNumberOrder,
    getWorkersData,
    getWorkersComplect,
    startProduction,
    dateOrder
  };
};

export default useStartProduction;
