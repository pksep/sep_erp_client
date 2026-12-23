import type { IScladMenuGroup } from '@/views/Sclad/interfaces/sclad-menu';

export const SCLAD_MENU_GROUPS: IScladMenuGroup[] = [
  {
    key: 'deficits',
    statusKey: 'deficits',
    labelKey: 'sclad.menuDeficits',
    iconName: 'alert-triangle',
    dataTestid: 'Sclad-Menu-Deficits',
    accent: 'danger',
    items: [
      {
        key: 'deficitizd',
        statusKey: 'deficitProduction',
        labelKey: 'sclad.deficit',
        dataTestid: 'Sclad-deficitProduction-deficitProduction',
        to: { name: 'deficitizd' },
        permission: {
          section: 'sclad',
          action: 'read',
          resource: 'deficitProduction'
        }
      },
      {
        key: 'deficitcbed',
        statusKey: 'deficitAssemblies',
        labelKey: 'sclad.assemblies',
        dataTestid: 'Sclad-deficitCbed-deficitCbed',
        to: { name: 'deficitcbed' },
        permission: {
          section: 'sclad',
          action: 'read',
          resource: 'deficitCbed'
        }
      },
      {
        key: 'deficitdetal',
        statusKey: 'deficitParts',
        labelKey: 'sclad.partsDeficit',
        dataTestid: 'Sclad-deficitDetal-deficitDetal',
        to: { name: 'deficitdetal' },
        permission: {
          section: 'sclad',
          action: 'read',
          resource: 'deficitDetal'
        }
      },
      {
        key: 'deficitmaterial',
        statusKey: 'deficitMaterials',
        labelKey: 'sclad.materialdeficit',
        dataTestid: 'Sclad-deficitMaterial-deficitMaterial',
        to: { name: 'deficitmaterial' },
        permission: {
          section: 'sclad',
          action: 'read',
          resource: 'deficitMaterial'
        }
      }
    ]
  },
  {
    key: 'orders',
    statusKey: 'orders',
    labelKey: 'sclad.menuOrdersAndIncoming',
    iconName: 'boxArrowDown',
    dataTestid: 'Sclad-Menu-Orders',
    items: [
      {
        key: 'material-purchase-requests',
        statusKey: 'materialPurchaseRequests',
        labelKey: 'sclad.materialPurchaseRequests',
        dataTestid: 'Sclad-PurchaseRequests',
        to: { name: 'material-purchase-requests' }
      },
      {
        key: 'ordersuppliers',
        statusKey: 'suppliers',
        labelKey: 'sclad.suppliers',
        dataTestid: 'Sclad-orderingSuppliers',
        to: { name: 'ordersuppliers' },
        permission: {
          section: 'sclad',
          action: 'read',
          resource: 'orderingSuppliers'
        }
      },
      {
        key: 'ordertoway',
        statusKey: 'transit',
        labelKey: 'sclad.transit',
        dataTestid: 'Sclad-orderedWay',
        to: { name: 'ordertoway' },
        permission: {
          section: 'sclad',
          action: 'read',
          resource: 'orderedWay'
        }
      },
      {
        key: 'comingsclad',
        statusKey: 'warehouseReceipts',
        labelKey: 'sclad.warehouse',
        dataTestid: 'Sclad-receiptsWarehouseForSuppliersAndProduction',
        to: { name: 'comingsclad' },
        permission: {
          section: 'sclad',
          action: 'read',
          resource: 'receiptsWarehouseForSuppliersAndProduction'
        }
      },
      {
        key: 'metalloworkingsclad',
        statusKey: 'stockOrderMetalworking',
        labelKey: 'sclad.metalworking',
        dataTestid: 'Sclad-stockOrderMetalworking',
        to: { name: 'metalloworkingsclad' },
        permission: {
          section: 'sclad',
          action: 'read',
          resource: 'stockOrderMetalworking'
        }
      },
      {
        key: 'assemblysclad',
        statusKey: 'stockOrderAssembly',
        labelKey: 'sclad.stockOrder',
        dataTestid: 'Sclad-stockOrderAssembly',
        to: { name: 'assemblysclad' },
        permission: {
          section: 'sclad',
          action: 'read',
          resource: 'stockOrderAssembly'
        }
      }
    ]
  },
  {
    key: 'complectation',
    statusKey: 'complectation',
    labelKey: 'sclad.menuComplectation',
    iconName: 'box',
    dataTestid: 'Sclad-Menu-Complectation',
    items: [
      {
        key: 'complectmetall',
        statusKey: 'metalworkingComplectation',
        labelKey: 'sclad.assemblyMetalworking',
        dataTestid: 'Sclad-metalworkingPackage',
        to: { name: 'complectmetall' },
        permission: {
          section: 'sclad',
          action: 'read',
          resource: 'metalworkingPackage'
        }
      },
      {
        key: 'completcbed',
        statusKey: 'assemblyComplectationToPlan',
        labelKey: 'sclad.kittingPerPlan',
        dataTestid: 'Sclad-completionCbedPlan',
        to: { name: 'completcbed' },
        permission: {
          section: 'sclad',
          action: 'read',
          resource: 'completionCbedPlan'
        }
      },
      {
        key: 'complect-kit',
        statusKey: 'completedSets',
        labelKey: 'sclad.sets',
        dataTestid: 'Sclad-completeSets',
        to: {
          name: 'complect-kit',
          params: {
            assembly_id: 0,
            childId: 'null',
            childType: 'null'
          }
        },
        permission: {
          section: 'sclad',
          action: 'read',
          resource: 'completeSets'
        }
      },
      {
        key: 'complectizd',
        statusKey: 'productComplectationToPlan',
        labelKey: 'sclad.kittingToPlan',
        dataTestid: 'Sclad-completionProductPlan',
        to: { name: 'complectizd' },
        permission: {
          section: 'sclad',
          action: 'read',
          resource: 'completionProductPlan'
        }
      }
    ]
  },
  {
    key: 'shipments',
    statusKey: 'shipments',
    labelKey: 'sclad.menuShipmentsAndConsumption',
    iconName: 'boxArrowUp',
    dataTestid: 'Sclad-Menu-Shipments',
    items: [
      {
        key: 'consumptionsclad',
        statusKey: 'warehouseConsumption',
        labelKey: 'sclad.consumptionFromWarehouse',
        dataTestid: 'Sclad-warehouseConsumption',
        to: { name: 'consumptionsclad' },
        permission: {
          section: 'sclad',
          action: 'read',
          resource: 'warehouseConsumption'
        }
      },
      {
        key: 'issuetopull',
        statusKey: 'shippingTasks',
        labelKey: 'sclad.shipmentTasks',
        dataTestid: 'Sclad-shippingTasks',
        to: { name: 'issuetopull' },
        permission: {
          section: 'sclad',
          action: 'read',
          resource: 'shippingTasks'
        }
      },
      {
        key: 'ordercomplit',
        statusKey: 'ordersShipped',
        labelKey: 'sclad.shipped',
        dataTestid: 'Sclad-ordersShipped',
        to: { name: 'ordercomplit' },
        permission: {
          section: 'sclad',
          action: 'read',
          resource: 'ordersShipped'
        }
      }
    ]
  },
  {
    key: 'online-boards',
    statusKey: 'onlineBoards',
    labelKey: 'sclad.menuOnlineBoard',
    iconName: 'table',
    dataTestid: 'Sclad-Menu-OnlineBoards',
    items: [
      {
        key: 'sclad-online-board',
        statusKey: 'warehouseBoard',
        labelKey: 'sclad.onlineBoard',
        dataTestid: 'Sclad-onlineBoardLink',
        to: { name: 'sclad-online-board' }
      },
      {
        key: 'sclad-board-production',
        statusKey: 'productionBoard',
        labelKey: 'sclad.onlineBoardProduction',
        dataTestid: 'Sclad-onlineBoardProductionLink',
        to: { name: 'sclad-board-production' }
      }
    ]
  },
  {
    key: 'analysis',
    statusKey: 'analysis',
    labelKey: 'sclad.menuAnalysis',
    iconName: 'briefcase',
    dataTestid: 'Sclad-Menu-Analysis',
    items: [
      {
        key: 'ostatokprod',
        statusKey: 'balances',
        labelKey: 'sclad.balances',
        dataTestid: 'Sclad-residuals-residuals',
        to: { name: 'ostatokprod' },
        permission: {
          section: 'sclad',
          action: 'read',
          resource: 'residuals'
        }
      },
      {
        key: 'revision',
        statusKey: 'revision',
        labelKey: 'sclad.revision',
        dataTestid: 'Sclad-revision-revision',
        to: {
          name: 'revision',
          params: {
            entityType: 'null',
            entityId: 'null'
          }
        },
        permission: {
          section: 'sclad',
          action: 'read',
          resource: 'revision'
        }
      },
      {
        key: 'movement-object',
        statusKey: 'movement',
        labelKey: 'sclad.movement',
        dataTestid: 'Sclad-movement-movement',
        to: { name: 'movement-object' },
        permission: {
          section: 'sclad',
          action: 'read',
          resource: 'movement'
        }
      },
      {
        key: 'racks',
        statusKey: 'racks',
        labelKey: 'sclad.racks',
        dataTestid: 'Sclad-racks',
        to: { name: 'racks' }
      },
      {
        key: 'actions',
        statusKey: 'actionsHistory',
        labelKey: 'leftMenu.actions',
        dataTestid: 'Sclad-actions',
        to: { name: 'actions' },
        permission: {
          section: 'actions',
          action: 'read'
        }
      }
    ]
  }
];
