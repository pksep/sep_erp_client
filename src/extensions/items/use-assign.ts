export const useAssignButtons = (): any => [
  {
    label: 'Присвоить к детали',
    testid: 'addingFileToDetal',
    permissionResource: 'files.attachments.detal'
  },
  {
    label: 'Присвоить к материалу',
    testid: 'addingFileToMaterial',
    permissionResource: 'files.attachments.material'
  },
  {
    label: 'Присвоить к сборочной единице',
    testid: 'addingFileToCbed',
    permissionResource: 'files.attachments.cbed'
  },
  {
    label: 'Присвоить к компании',
    testid: 'addingFileToCompany',
    permissionResource: 'files.attachments.company'
  },
  {
    label: 'Присвоить к изделию',
    testid: 'addingFileToProduct',
    permissionResource: 'files.attachments.product'
  },
  {
    label: 'Присвоить к техники или инвентарю',
    testid: 'addingFileToInventary',
    permissionResource: 'files.attachments.inventory'
  },
  {
    label: 'Присвоить к оборудованию',
    testid: 'addingFileToEquipment',
    permissionResource: 'files.attachments.equipment'
  },
  {
    label: 'Присвоить к пользователю',
    testid: 'addingFileToUser',
    permissionResource: 'files.attachments.user'
  },
  {
    label: 'Присвоить к инструменту или оснастке',
    testid: 'addingFileToTools',
    permissionResource: 'files.attachments.instrument'
  }
];
