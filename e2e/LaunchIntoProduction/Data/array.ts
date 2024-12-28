import {
  nameProduct,
  nameDescendantsCbed1,
  nameDescendantsCbed2,
  nameDescendantsCbed3,
  nameDescendantsCbed4,
  nameDescendatnsDetail1,
  nameDescendatnsDetail2,
  nameDescendatnsDetail3,
  nameDescendatnsDetail4,
  nameDescendatnsDetail5,
  nameDescendatnsDetail6,
  articleProduct,
  designationProduct
} from './create-product';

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
export const descendatsZergs = [];
export const descandatsQueen = [];
export const cbedsFromBase = [];
export const detailFromBase = [];

export const cbedsFromOrder = [];
export const detailFromOrder = [];
export const cbedsFromOrderAfterChange = [];
export const detailFromOrderAfterChange = [];
export const cbedsAfterChangeProduct = [];
export const detailAfterChangeProduct = [];
// Массивы для ранее созданных изделий
export const details = [
  nameDescendatnsDetail1,
  nameDescendatnsDetail2,
  nameDescendatnsDetail3,
  nameDescendatnsDetail4,
  nameDescendatnsDetail5,
  nameDescendatnsDetail6
];
export const cbeds = [
  nameDescendantsCbed1,
  nameDescendantsCbed2,
  nameDescendantsCbed3,
  nameDescendantsCbed4
];

// Потомки Первой созданной сущнсоти. cbeds[0]
export const cbedsDescendants1 = [
  { name: nameDescendantsCbed2, quantity: '1' },
  { name: nameDescendantsCbed3, quantity: '1' }
];
export const detailsDescendants1 = [
  { name: nameDescendatnsDetail1, quantity: '1' },
  { name: nameDescendatnsDetail2, quantity: '1' }
];

// Потомки Второй сущности. cbeds[1]
export const cbedsDescendants2 = [
  { name: nameDescendantsCbed3, quantity: '2' },
  { name: nameDescendantsCbed4, quantity: '2' }
];
export const detailsDescendants2 = [
  { name: nameDescendatnsDetail2, quantity: '2' },
  { name: nameDescendatnsDetail3, quantity: '2' }
];

export const cbedsForProduct = [
  { name: nameDescendantsCbed1, quantity: '1' },
  { name: nameDescendantsCbed2, quantity: '1' }
];

export const detailForProduct = [
  { name: nameDescendatnsDetail5, quantity: '2' },
  { name: nameDescendatnsDetail6, quantity: '2' }
];
