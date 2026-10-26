/** Контракт существующего маршрута выдачи номера заказа поставки. */
export interface ISupplyApi {
  getNewNumberOrder(): Promise<string>;
}
