import { ActionEntityTypes } from '@sep-erp-server/zod-shared';

const parentTableBodyLabel = 'parentFilter.table.rowTitle';

export const useParentTableItems = ({ entity, is }) => {
  if (is === ActionEntityTypes.detal)
    return [
      {
        title: `${parentTableBodyLabel}.${is}`,
        entities: entity
      }
    ];
  if (is === ActionEntityTypes.cbed)
    return [
      {
        title: `${parentTableBodyLabel}.${is}`,
        entities: entity
      }
    ];
  if (is === ActionEntityTypes.product)
    return [
      {
        title: `${parentTableBodyLabel}.${is}`,
        entities: entity
      }
    ];
};
