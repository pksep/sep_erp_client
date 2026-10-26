import type { IMenuItem } from '@/extensions/items/interface/menu-item.interface';
import {
  BASE_PRODUCTS_VIEW_POLICY,
  TIME_TRACKING_VIEW_PERMISSION
} from '@/utils/permissions/permission-policies';

export const useMenuItems: IMenuItem[] = [
  {
    name: '',
    icon: '',
    label: 'leftMenu.basics'
  },
  {
    name: 'main',
    icon: 'mainPage',
    label: 'leftMenu.generalPage'
  },
  {
    name: 'resultwork',
    icon: 'chartLine',
    label: 'leftMenu.results',
    permission: { resource: 'general.work-results', action: 'view' }
  },
  {
    name: 'time-tracking',
    icon: 'calendar',
    label: 'leftMenu.timeTracking',
    permission: TIME_TRACKING_VIEW_PERMISSION
  },
  {
    name: 'projects',
    icon: 'project',
    label: 'leftMenu.projects',
    permission: { resource: 'general.projects', action: 'view' }
  },
  {
    name: 'calendar',
    icon: 'calendar',
    label: 'leftMenu.calendar',
    permission: { resource: 'general.calendar', action: 'view' }
  },
  {
    name: 'knowledge-base',
    icon: 'fileText',
    label: 'leftMenu.knowledgeBase'
  },
  {
    name: '',
    icon: '',
    label: 'leftMenu.crm'
  },
  {
    name: 'crm-dashboard',
    icon: 'chartLine',
    label: 'leftMenu.crmPanel',
    permission: { resource: 'general.crm', action: 'view' }
  },
  {
    name: 'crm-deals',
    icon: 'project',
    label: 'leftMenu.crmDeals',
    permission: { resource: 'general.crm', action: 'view' }
  },
  {
    name: 'crm-leads',
    icon: 'usersGroup',
    label: 'leftMenu.crmLeads',
    permission: { resource: 'general.crm', action: 'view' }
  },
  {
    name: '',
    icon: '',
    label: 'leftMenu.bases'
  },
  {
    name: 'baseproduct',
    icon: 'baseProduct',
    label: 'leftMenu.partsDatabase',
    permission: BASE_PRODUCTS_VIEW_POLICY
  },
  {
    name: 'basematerial',
    icon: 'theDatabaseOfMaterials',
    label: 'leftMenu.material',
    permission: { resource: 'catalog.materials', action: 'view' }
  },
  {
    name: 'basetools',
    icon: 'theBaseOfTheTool',
    label: 'leftMenu.equipment',
    permission: { resource: 'catalog.tools', action: 'view' }
  },
  {
    name: 'baseequipment',
    icon: 'equipmentBase',
    label: 'leftMenu.base',
    permission: { resource: 'catalog.equipment', action: 'view' }
  },
  {
    name: 'inventary',
    icon: 'baseOfEquipmentAndInventory',
    label: 'leftMenu.machinery',
    permission: { resource: 'catalog.inventory', action: 'view' }
  },
  {
    name: 'filebase',
    icon: 'fileDatabase',
    label: 'leftMenu.file',
    permission: { resource: 'files.library', action: 'view' }
  },
  {
    name: 'contactbase',
    icon: 'usersGroup',
    label: 'leftMenu.contacts',
    permission: { resource: 'catalog.contacts', action: 'view' }
  },
  {
    name: 'companybase',
    icon: 'company',
    label: 'leftMenu.companies',
    permission: { resource: 'catalog.companies', action: 'view' }
  },
  {
    name: 'issueshipment',
    icon: 'shippingTasks',
    label: 'leftMenu.issueShipments',
    permission: { resource: 'shipping.tasks', action: 'view' }
  },
  {
    name: '',
    icon: '',
    label: 'leftMenu.other'
  },
  {
    name: 'sclad',
    icon: 'warehouse',
    label: 'leftMenu.warehouse',
    permission: { resource: 'warehouse.overview', action: 'view' }
  },
  {
    name: 'production',
    icon: 'production',
    label: 'leftMenu.production',
    permission: { resource: 'production.overview', action: 'view' }
  },
  {
    name: 'production-model',
    icon: 'equipmentBase',
    label: 'leftMenu.productionModel',
    permission: { resource: 'production.overview', action: 'view' }
  },
  {
    name: 'actions',
    icon: 'action',
    label: 'leftMenu.actions',
    permission: { resource: 'control.actions', action: 'view' }
  },
  {
    name: 'archive',
    icon: 'menu-archive',
    label: 'leftMenu.archive',
    permission: { resource: 'control.archive', action: 'view' }
  }
];
