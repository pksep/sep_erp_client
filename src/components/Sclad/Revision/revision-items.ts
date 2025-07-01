import { EntityTypes } from '@sep-erp-server/zod-shared';

export const revisionTableItems = {
  header: [
    { label: 'revision.table.type', show: EntityTypes.material },
    {
      label: 'revision.table.factoryNumber',
      show: EntityTypes.product
    },
    { label: 'revision.table.designation', show: 'noMaterial' },
    { label: 'revision.table.name', show: 'both' },
    { label: 'revision.table.current', show: 'both' },
    { label: 'revision.table.actual', show: 'both' }
  ]
};

export const revisionHistoryTableItems = {
  header: [
    { label: 'revision.table.name' },
    { label: 'revision.historyTable.responisble' },
    { label: 'revision.historyTable.was' },
    { label: 'revision.historyTable.became' },
    { label: 'revision.historyTable.dateTime' },
    { label: 'revision.table.type' }
  ]
};
