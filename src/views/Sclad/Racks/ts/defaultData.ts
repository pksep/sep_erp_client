import { CellType, ShelfType } from '@sep-erp-server/zod-shared';

export const returnEmptyCell = (widthToSet?: number): CellType => {
    return {
        width: widthToSet || 1,
        cbed_ids: [],
        detal_ids: [],
        product_ids: [],
        material_ids: []
    };
};

export const returnEmptyShelf = (): ShelfType => {
    return {
        cells: [returnEmptyCell()],
        height: 4
    };
};
