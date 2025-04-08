export const useAssignButtons = ({ functions }): any => [
  {
    label: 'Присвоить к Детали',
    testid: 'addingFileToDetal',
    clickFn: (e: Event): void => functions.addingFileToDetal(e)
  },
  {
    label: 'Присвоить к Сборочной единице',
    testid: 'addingFileToCbed',
    clickFn: (e: Event): void => functions.addingFileToCbed(e)
  },
  {
    label: 'Присвоить к Изделию',
    testid: 'addingFileToProduct',
    clickFn: (e: Event): void => functions.addingFileToProduct(e)
  },
  {
    label: 'Присвоить к Оборудованию',
    testid: 'addingFileToEquipment',
    clickFn: (e: Event): void => functions.addingFileToEquipment(e)
  },
  {
    label: 'Присвоить к Инструменту или оснастки',
    testid: 'addingFileToTools',
    clickFn: (e: Event): void => functions.addingFileToTools(e)
  },
  {
    label: 'Присвоить к Материалу',
    testid: 'addingFileToMaterial',
    clickFn: (e: Event): void => functions.addingFileToMaterial(e)
  },
  {
    label: 'Присвоить к Поставщику',
    testid: 'addingFileToProvider',
    clickFn: (e: Event): void => functions.addingFileToProvider(e)
  },
  {
    label: 'Присвоить к Покупателю',
    testid: 'addingFileToBuyer',
    clickFn: (e: Event): void => functions.addingFileToBuyer(e)
  },
  {
    label: 'Присвоить к Техники или инвентарю',
    testid: 'addingFileToInventary',
    clickFn: (e: Event): void => functions.addingFileToInventary(e)
  },
  {
    label: 'Присвоить к Пользователю',
    testid: 'addingFileToUser',
    clickFn: (e: Event): void => functions.addingFileToUser(e)
  }
];
