export const useAssignButtons = (): any => [
  {
    label: 'Присвоить к Детали',
    testid: 'addingFileToDetal',
    permissionResource: 'files.attachments.detal'
  },
  {
    label: 'Присвоить к Материалу',
    testid: 'addingFileToMaterial',
    permissionResource: 'files.attachments.material'
  },
  {
    label: 'Присвоить к Сборочной единице',
    testid: 'addingFileToCbed',
    permissionResource: 'files.attachments.cbed'
  },
  {
    label: 'Присвоить к Компании',
    testid: 'addingFileToCompany',
    permissionResource: 'files.attachments.company'
  },
  {
    label: 'Присвоить к Изделию',
    testid: 'addingFileToProduct',
    permissionResource: 'files.attachments.product'
  },
  {
    label: 'Присвоить к Техники или инвентарю',
    testid: 'addingFileToInventary',
    permissionResource: 'files.attachments.inventory'
  },
  {
    label: 'Присвоить к Оборудованию',
    testid: 'addingFileToEquipment',
    permissionResource: 'files.attachments.equipment'
  },
  {
    label: 'Присвоить к Пользователю',
    testid: 'addingFileToUser',
    permissionResource: 'files.attachments.user'
  },
  {
    label: 'Присвоить к Инструменту или Оснастке',
    testid: 'addingFileToTools',
    permissionResource: 'files.attachments.instrument'
  }
];
