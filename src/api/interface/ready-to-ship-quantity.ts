/** Ответ отдельного запроса готового количества до обновления общего пакета. */
export interface IReadyToShipQuantityResponse {
  id: number;
  ready_to_ship_quantity: number;
}

/** Доступность учитывает назначения всем остальным ЗО этого изделия. */
export interface IReadyToShipQuantityAvailability {
  id: number;
  kol: number;
  status: string;
  ready_to_ship_quantity: number | null;
  /** Остаток без назначений другим ЗО, без ограничения потребностью текущего. */
  freeQuantity: number;
  availableQuantity: number;
}

/** Фактический статус после проверки доступности сервером. */
export interface IReadyToShipStatusResponse {
  id: number;
  status: string;
  ready_to_ship_quantity: number | null;
  available_ready_to_ship_quantity: number;
}
