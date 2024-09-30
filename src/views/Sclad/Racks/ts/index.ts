import { ShelfType } from '@sep-erp-server/zod-shared';
import { returnEmptyCell, returnEmptyShelf } from './defaultData';

/**
 * функция генерирует массив стеллажа
 * @param xSize размерность массива по оси X
 * @param ySize размерность массива по оси Y
 * @param currentArray текущий стеллаж
 * @returns
 */
export const generateShelfArray = (
  xSize: number,
  ySize: number,
  currentArray: ShelfType[]
): ShelfType[] => {
  let newArray = currentArray.slice(0, ySize);

  for (let yIndex = 0; yIndex < ySize; yIndex++) {
    if (!newArray[yIndex]) {
      newArray[yIndex] = returnEmptyShelf();
    }
    newArray[yIndex].cells = newArray[yIndex].cells.splice(0, xSize);
    for (let xIndex = 0; xIndex < xSize; xIndex++) {
      if (!newArray[yIndex]?.cells[xIndex]) {
        newArray[yIndex].cells[xIndex] = returnEmptyCell();
      }
      if (
        newArray[yIndex - 1]?.cells[xIndex]?.width > 1 &&
        newArray[yIndex - 1]?.cells[xIndex]?.width !==
          newArray[yIndex]?.cells[xIndex]?.width
      ) {
        newArray = newArray.map(currentShelf => {
          return {
            ...currentShelf,
            cells: currentShelf.cells.map((currentCell, cellIndex) => {
              return {
                ...currentCell,
                width:
                  cellIndex === xIndex
                    ? newArray[yIndex - 1]?.cells[xIndex]?.width
                    : currentCell.width
              };
            })
          };
        });
      }
    }
  }

  return newArray;
};
