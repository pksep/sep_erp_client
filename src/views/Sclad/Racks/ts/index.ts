import { ShelfType } from '@sep-erp-server/zod-shared';
import { returnEmptyCell, returnEmptyShelf } from './defaultData';

export const generateShelfArray = (
  xSize: number,
  ySize: number,
  currentArray: ShelfType[]
): ShelfType[] => {
  const newArray = currentArray.slice(0, ySize);

  for (let yIndex = 0; yIndex < ySize; yIndex++) {
    if (!newArray[yIndex]) {
      newArray[yIndex] = returnEmptyShelf();
    }
    newArray[yIndex].cells = newArray[yIndex].cells.splice(0, xSize);
    for (let xIndex = 0; xIndex < xSize; xIndex++) {
      if (!newArray[yIndex]?.cells[xIndex]) {
        newArray[yIndex].cells[xIndex] = returnEmptyCell();
      }
    }
  }

  return newArray;
};
