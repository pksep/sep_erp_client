import { TableHeaderItem } from '@/utils/types/types';

export const resultWorkItems: {
  header: TableHeaderItem[];
  subHeader: TableHeaderItem[];
} = {
  header: [
    { label: 'tabelNumber', rowspan: 2 },
    {
      label: 'employee',
      rowspan: 2
    },
    { label: 'date', rowspan: 2 },
    { label: 'operation', rowspan: 2 },

    { label: 'essence', colspan: 5 },
    { label: 'oneItem', colspan: 3 },
    { label: 'party', colspan: 3 },
    { label: 'allTime', rowspan: 2 }
  ],
  subHeader: [
    { label: 'image' },
    { label: 'type' },
    { label: 'designation' },
    { label: 'name' },
    { label: 'quantity' },
    {
      label: 'preTime',
      tooltip: {
        label: 'preTimeFull',
        position: 'top-right'
      }
    },
    {
      label: 'auxTime',
      tooltip: {
        label: 'auxTimeFull',
        position: 'top-right'
      }
    },
    {
      label: 'machTime',
      tooltip: {
        label: 'machTimeFull',
        position: 'top-right'
      }
    },
    {
      label: 'preTime',
      tooltip: {
        label: 'preTimeFull',
        position: 'top-right'
      }
    },
    {
      label: 'auxTime',

      tooltip: {
        label: 'auxTimeFull',
        position: 'top-right'
      }
    },

    {
      label: 'machTime',
      tooltip: {
        label: 'machTimeFull',
        position: 'top-right'
      }
    }
  ]
};
