enum PositionToEnum {
  top = 'top',
  bottom = 'bottom'
}

export interface IPositionMovingParams {
  inx: number;
  positionTo: PositionToEnum;
  items: any[];
}
export const movingPositionsInArray = (data: IPositionMovingParams) => {
  try {
    const findItem = data.items[data.inx];
    if (!findItem) return data.items;

    if (data.positionTo === PositionToEnum.top && data.items[data.inx - 1]) {
      data.items[data.inx] = data.items[data.inx - 1];
      data.items[data.inx - 1] = findItem;
    } else if (
      data.positionTo === PositionToEnum.bottom &&
      data.items[data.inx + 1]
    ) {
      data.items[data.inx] = data.items[data.inx + 1];
      data.items[data.inx + 1] = findItem;
    }

    return data.items;
  } catch (err) {
    console.error(err);
    return data.items;
  }
};
