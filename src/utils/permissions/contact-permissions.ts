import type { TPermissionPolicy } from '@/stores/interfaces/permissions/interface';

/** Полное право на клиентов включает работу с карточкой контакта через штатную форму. */
export const contactPermission = (
  action: 'view' | 'create' | 'update'
): TPermissionPolicy => ({
  anyOf: [
    { resource: 'catalog.contacts', action },
    { resource: 'chat.clients', action: 'view' }
  ]
});
