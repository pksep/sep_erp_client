interface IDeficitTableItems {
  header: {
    label: string;
    full?: string;
  }[];
  searchPlaceholder: string;
}
export const deficitTableItems: IDeficitTableItems = {
  header: [
    { label: 'views.deficits.designation' },
    { label: 'views.deficits.name' },
    { label: 'views.deficits.dueDate' },
    { label: 'views.deficits.plannedDeliveryDate' },
    { label: 'views.deficits.deficit' },
    {
      label: 'views.deficits.potentialStock',
      full: 'views.deficits.potentialStockFull'
    },
    { label: 'views.deficits.stock' },
    { label: 'views.deficits.status' },
    { label: 'views.deficits.minStock' },
    { label: 'views.deficits.recommendedStock' },
    { label: 'views.deficits.timeNormPerUnit' },
    { label: 'views.deficits.qwq' },
    { label: 'views.deficits.orderedForProduction' },
    { label: 'views.deficits.actualStock' }
  ],
  searchPlaceholder: 'views.deficits.searchPlaceholder'
};
