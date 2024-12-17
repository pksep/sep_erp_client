// Добавляем интерфейс для элементов массива
interface Equipment {
  quantity: string;
  // другие поля, если они есть
  name?: string;
  designation?: string;
}

export const comparisonDescendants = [];
export const descendants = [];
export const changeDescendants = [];
export const equipmentOrder: Equipment[] = [];
export const equipmentOrderChangeQuantity: Equipment[] = [];
export const equipmentCheck: Equipment[] = [];
export const descendantsProduct: Equipment[] = [];
export const preservingDescendants = [];

// Массивы для ранее созданных изделий
