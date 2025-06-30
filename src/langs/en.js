import { OrderToWayProviderEnum } from '@/components/Sclad/OrderToWay/enum';
import { MonthEnum, RecourcesEntityEnum } from '@/utils/enums';
import {
  ActionEntityTypes,
  EntityTypes,
  EnumRequisitesUserType,
  IzdType,
  StatusStockOrderEnum,
  statusWorkingsDeficit,
  EnumSubdivision
} from '@sep-erp-server/zod-shared';

export default {
  views: {
    settings: {
      unitsOfMeasurement: 'Units of measurement',
      technologicalProcessOperations: 'Technological process operations',
      priceHors: 'Standard hourly rate',
      uthetWorkTime: 'Time tracking'
    },
    profile: 'My profile',
    deficits: {
      designation: 'Designation',
      name: 'Name',
      dueDate: 'Due Date',
      plannedDeliveryDate: 'Planned Delivery Date',
      deficit: 'Deficit',
      searchPlaceholder: 'Search by order number, article, or name',
      potentialStock: 'Potential for Order Warehouse',
      stock: 'Stock',
      status: 'Status',
      qwq: 'Own',
      minStock: 'Min. Stock',
      recommendedStock: 'Recommended Stock',
      timeNormPerUnit: 'Time Norm per Unit',
      orderedForProduction: 'Ordered for Production',
      actualStock: 'Actual Stock'
    }
  },
  roles: {
    title: {
      base: 'Base',
      production: 'Production',
      storage: 'Storage',
      others: 'Others',
      settings: 'Settings'
    }
  },
  leftMenu: {
    generalPage: 'Main',
    products: 'NPO Avtomotiv products',
    results: 'Performance results',
    library: 'Library',
    tasks: 'Tasks',
    unitDatabase: 'Assembly unit database',
    partsDatabase: 'Parts database',
    material: 'Material database',
    equipment: 'Tool and equipment database',
    base: 'Equipment base',
    machinery: 'Base of machinery and equipment',
    supplier: 'Supplier base',
    buyer: 'Buyer base',
    file: 'File database',
    issueShipments: 'Shipping tasks',
    warehouse: 'Warehouse',
    scrap: 'Scrap',
    waste: 'Waste',
    writeOff: 'Write-off',
    reports: 'Reports',
    reclamation: 'Reclamation',
    archive: 'Archive',
    production: 'Production',
    action: 'Actions',
    contacts: 'Contacts',
    companies: 'Companies'
  },
  production: {
    metalworking: 'Metalworking',
    assembly: 'Assembly'
  },
  sclad: {
    deficit: 'Product deficit',
    assemblies: 'Shortage of Assemblies',
    partsDeficit: 'Parts deficit',
    balances: 'Stock balances of products, assemblies and parts',
    revision: 'Revision',
    movement: 'Movement of Izd, SB, D',
    materialdeficit: 'Material deficit',
    balancesInStock: 'Material balances in stock',
    suppliers: 'Ordered from suppliers',
    transit: 'Ordered / in transit',
    shipped: 'Orders shipped',
    metalworking: 'Stock order for Metalworking',
    stockOrder: 'Stock order for Assembly',
    consumption: 'Average Consumption / Consumption TOTAL',
    racks: 'Racks',
    warehouse: 'Receipt to the warehouse from suppliers and production',
    consumptionFromWarehouse: 'Consumption from warehouse',
    office: 'Movement: warehouse / production / office',
    wasteWarehouse: 'Waste warehouse',
    shipmentTasks: 'Shipment tasks',
    shortageOnPlan: 'Material shortage on plan (metalworking)',
    deficitPerPlan: 'Material deficit per plan (assembly)',
    profileCutting: 'Circle / profile cutting',
    sheetCutting: 'Sheet cutting',
    assemblyMetalworking: 'Assembly Metalworking',
    kittingPerPlan: 'Assembly kitting per plan',
    kittingToPlan: 'Parts kitting to plan',
    sets: 'Complete sets',
    productWarehouse: 'Product warehouse',
    materialsWarehouse: 'Materials warehouse',
    planRequirements: 'Plan requirements',
    metalworkingEquipment: 'Metalworking equipment',
    assemblyAndProduct: 'Assembly and Product kitting',
    onlineBoard: 'Online board',
    onlineBoardProduction: 'Online board production'
  },
  settings: {
    staff: 'Staff',
    measurement: 'Units of measurement',
    blanks: 'Material bases. mat. for blanks',
    purchased: 'Material base. purchased parts',
    consumables: 'Material bases. consumables',
    processOperations: 'Process operations',
    equipment: 'Tool and equipment base',
    equipmentBase: 'Equipment base',
    nonProduction: 'Base of non-production equipment and inventory',
    shortage: 'Stock shortage',
    workingTime: 'Working time management',
    roles: 'User roles',
    positions: 'Staff positions',
    library: 'Library sections',
    hourlyRate: 'Standard hourly rate',
    settings: 'Saving databases, settings, history of actions',
    action: 'Action history'
  },
  workType: {
    objectives: 'Objectives',
    tasksForMe: 'Tasks for me',
    tasksFromMe: 'Tasks from me',
    followUp: 'Follow-up',
    companyWideTasks: 'Company-wide tasks'
  },
  workStatus: {
    data: 'Data',
    daysLeft: 'Days left',
    Source: 'Source',
    Controller: 'Controller',
    Note: 'Note',
    ExecuteTo: 'Execute to',
    Status: 'Status'
  },
  typeUnits: {
    'technical units': 'Technical units',
    'economic units': 'Economic units',
    'volume units': 'Volume units',
    'area units': 'Area units',
    'time units': 'Time units',
    'length units (length l width a height b)':
      'Units of length (Length L Width A Height B)',
    'mass units': 'Units of mass',
    'quantitative units': 'Quantitative units'
  },
  unitDefignation: {
    m2: 'm2',
    d: 'd',
    m: 'm',
    mm: 'm',
    kg: 'kg',
    'kg/m3': 'kg/m3',
    pcs: 'pcs',
    l: 'l',
    m3: 'm3',
    'square meter': 'Square meter',
    day: 'Day',
    meter: 'Meter',
    millimeter: 'Millimeter',
    kilogram: 'Kilogram',
    'kg per cubic meter': 'Kg per cubic metre',
    piece: 'Piece',
    liter: 'Liter',
    'cubic meter': 'Cubic meter',
    'full record': 'Full record',
    'short record': 'Short record'
  },
  entityNames: {
    all: 'All',
    [ActionEntityTypes.product]: 'Product',
    [ActionEntityTypes.cbed]: 'Assembly Unit',
    [ActionEntityTypes.rack]: 'Rack',
    [ActionEntityTypes.tools]: 'Tools',
    [ActionEntityTypes.shcomplit]: 'Finished Goods',
    [ActionEntityTypes.detal]: 'Part',
    [ActionEntityTypes.equipment]: 'Equipment',
    [ActionEntityTypes.provider]: 'Provider',
    [ActionEntityTypes.document]: 'Document',
    [ActionEntityTypes.material]: 'Material',
    [ActionEntityTypes.instrument]: 'Instrument',
    [ActionEntityTypes.tech_process]: 'Tech Process',
    [ActionEntityTypes.buyer]: 'Buyer',
    [ActionEntityTypes.inventary]: 'Inventory',
    [ActionEntityTypes.shipment]: 'Shipment',
    [ActionEntityTypes.metaloworking]: 'Metalworking',
    [ActionEntityTypes.ass]: 'Assembly',
    [ActionEntityTypes.assembly_kit]: 'Assembly Kit',
    [ActionEntityTypes.stock_order]: 'Stock Order',
    [ActionEntityTypes.stock_order_item]: 'Stock Order Item',
    [ActionEntityTypes.operation]: 'Operation',
    [ActionEntityTypes.mark]: 'Mark',
    [ActionEntityTypes.user]: 'User',
    [ActionEntityTypes.role]: 'Role',
    [ActionEntityTypes.issue]: 'Issue',
    [ActionEntityTypes.movement_object]: 'Movement Object',
    [ActionEntityTypes.waybill]: 'Waybill',
    [ActionEntityTypes.deliveries]: 'Deliveries',
    [ActionEntityTypes.production_task]: 'Production Task',
    [ActionEntityTypes.type_operation]: 'Type Operation'
  },
  staff: {
    table: {
      headers: {
        tabel: 'Tabel number',
        jobTitle: 'Job title',
        fullName: 'Full name'
      }
    },
    requisites: {
      [EnumRequisitesUserType.addres]: 'Permanent address',
      // функция транслита работает только в нижнем регистре
      [EnumRequisitesUserType.adressProps.toLowerCase()]:
        'Address of registration',
      [EnumRequisitesUserType.email]: 'Email',
      [EnumRequisitesUserType.phone]: 'Phone',
      [EnumRequisitesUserType.telegram]: 'Telegram',
      [EnumRequisitesUserType.other]: 'Other'
    }
  },
  technologicalProcessOperations: {
    table: {
      headers: {
        nameOperation: 'Operation name',
        accounting: 'Employee output accounting in standard hours',
        others: 'Other parameters',
        preparatory: 'Preparatory',
        auxiliary: 'Auxiliary',
        main: 'Main',
        CHPU: 'CNC',
        cutCicrle: 'Circle/profile cutting',
        cutList: 'Sheet cutting',
        responsible: 'Responsible persons',
        usedInSections: 'Used in sections',
        metalworking: 'Metalworking',
        assembly: 'Assembly',
        stock: 'Stock'
      }
    }
  },
  uthetWorkTime: {
    table: {
      headers: {
        mounth: 'Mounth',
        countWorkDay: 'Number of working days',
        workHours: 'Working hours'
      }
    }
  },
  months: {
    [MonthEnum.january]: 'January',
    [MonthEnum.february]: 'February',
    [MonthEnum.march]: 'March',
    [MonthEnum.april]: 'April',
    [MonthEnum.may]: 'May',
    [MonthEnum.june]: 'June',
    [MonthEnum.july]: 'July',
    [MonthEnum.august]: 'August',
    [MonthEnum.september]: 'September',
    [MonthEnum.october]: 'October',
    [MonthEnum.november]: 'November',
    [MonthEnum.december]: 'December'
  },
  orderFilter: {
    title: 'Orders filter',
    chips: {
      shipment: 'Shipment tasks',
      storage: 'Warehouse orders'
    },
    table: {
      headers: {
        order: 'Customer order from the shipment task',
        urgentDate: 'Date by urgency',
        storage: 'Warehouse order',
        planeDate: 'Scheduled shipment date'
      },
      placeholder: {
        search: 'Поиск по номеру заказа'
      }
    },
    tooltip: {
      resetLabel: 'First you need to choose a position',
      table: {
        headers: {
          product: 'Product',
          buyer: 'Buyer'
        }
      }
    }
  },
  comingToSclad: {
    filters: {
      provider: 'Provider'
    },
    table: {
      headers: {
        numberWaybill: '№ Waybill',
        dateArrival: 'Arrival date',
        numberOrder: '№ Order',
        provider: 'Provider',
        cause: 'Cause',
        sum: 'Sum,rub'
      },
      search: {
        placeholder: 'Search by designation or name'
      },

      tooltips: {
        popover: 'Note',
        count: 'Count',
        note: 'Note',
        table: {
          headers: {
            designation: 'Designation',
            name: 'Name',
            um: 'UM',
            count: 'Count',
            note: 'Note',
            type: 'Type',
            sum: 'Sum',
            totalSum: 'Total sum'
          }
        }
      },

      providers: {
        metalloworking: 'Metalloworking',
        assembly: 'Assembly',
        warehouse: 'Warehouse',
        company: 'Company'
      },

      popover: {
        note: 'Note'
      }
    },
    buttons: {
      print: 'Print',
      parish: 'Create a parish'
    }
  },
  orderToWay: {
    table: {
      headers: {
        number: '№ Order',
        dataCreate: 'creation date',
        provider: 'Provider',
        nameProveder: 'Name provider',
        numberWaybillAndDate: '№ Waybill and date',
        sum: 'Sum, rub'
      },
      search: {
        placeholder: 'Search by order number, name or designation of entity'
      },
      body: {
        names: {
          metalloworking: 'Metallowirking',
          assembly: 'Assembly'
        },
        providerType: {
          [OrderToWayProviderEnum.metallowirking]: 'Metalloworking',
          [OrderToWayProviderEnum.assembly]: 'Assembly',
          [OrderToWayProviderEnum.company]: 'Company'
        }
      },
      tooltip: {
        table: {
          headers: {
            designation: 'Designation',
            name: 'Name',
            um: 'UM',
            count: 'Count',
            note: 'Note',
            sum: 'Sum',
            totalSum: 'Total sum'
          }
        }
      }
    }
  },
  entityType: {
    [EntityTypes.cbed]: 'Assembly',
    [EntityTypes.detal]: 'Detal',
    [EntityTypes.material]: 'Material',
    [EntityTypes.product]: 'Product'
  },
  stockOrder: {
    complectTable: {
      headers: {
        number: '№ order',
        designation: 'Designation',
        name: 'Name',
        status: 'Status',
        numberInOrder: 'Number in task',
        numberDone: 'Number of done'
      },
      selectDiabled: 'This item is already archived'
    },
    status: {
      [StatusStockOrderEnum.ready]: 'Ready',
      [StatusStockOrderEnum.ordered]: 'Ordered',
      [StatusStockOrderEnum.archive]: 'In archive'
    }
  },
  orderList: {
    title: 'Order list',
    table: {
      headers: {
        number: '№ Order',
        dateOrder: 'Order date',
        dateUrgency: 'Date by urgency',
        datePlane: 'Scheduled shipment date',
        countProduct: 'Number of items per order',
        countTask: 'Number per order',
        deficit: 'Deficit per order',
        arrivedOnOrder: 'Arrived on order',
        pz: 'made in PZ',
        dateCreate: 'Create date'
      }
    },
    info: {
      cbed: 'For assembly',
      detal: 'For detal',
      product: 'For product',
      material: 'For material',
      designation: 'Designation',
      demandByStorageOrder: 'Storage order demand',
      quantityInStock: 'Quantity in storage'
    },
    blockTitle: {
      customerOrder: 'Customer order',
      storageOrder: 'Storage order',
      productionTasks: 'Production tasks'
    },
    totals: {
      total: 'Total',
      totalByOrders: 'Total by orders',
      remaining: 'Remaining to do'
    },

    empty: {
      order: 'Заказов нет',
      tasks: 'Производственных заданий нет'
    }
  },
  deficit: {
    detal: {
      filters: {
        titles: {
          status: 'Status',
          deficit: 'Deficit'
        }
      },
      table: {
        headers: {
          designation: 'Designation',
          name: 'Name',
          dateUrgency: 'Date by urgency',
          datePlane: 'Sheduled shipment date',
          deficit: 'Deficit',
          orderDemand: 'warehouse order demand',
          balance: 'Balance',
          takingIntoAccountCbedAndProduct:
            'Taking into account the receipt of assembly and product',
          status: 'Status',
          minBalance: 'Min balance',
          recommendedBalance: 'recommended balance',
          CNC: 'CNC',
          standartTimePerUnit: 'Standard time per unit',
          count: 'My quantity',
          orderFromProduction: 'Order from production',
          deficitTakingIntoAccount: 'Deficit takin into account',
          realBalance:
            'Actual balance taking into account planned shipments and planned production'
        },
        search: {
          placeholder: 'Search by article or name'
        },
        cnc: {
          yes: 'Yes',
          no: 'No'
        },
        actions: {
          order: 'Order',
          note: 'Note',
          techProcess: 'Technical process'
        },
        tooltip: {
          orderDemand: 'warehouse order demand',
          minBalance: 'minimum balance',
          recommendedBalance: 'recommended balance',
          count: 'Quantity (def.=recommended quantity)',
          realBalance:
            'Actual balance taking into account planned shipments and planned production',
          orderNote: 'Order, note, etc.'
        },
        status: {
          [statusWorkingsDeficit.notOrder]: 'Not ordered',
          [statusWorkingsDeficit.order]: 'Ordered'
        }
      },
      buttons: {
        putIntoProduction: 'Put into production'
      }
    },
    izd: {
      filters: {
        titles: {
          status: 'Status',
          deficit: 'Deficit'
        }
      },
      table: {
        headers: {
          designation: 'Designation',
          article: 'Article',
          name: 'Name',
          dateUrgency: 'Date by urgency',
          datePlane: 'Sheduled shipment date',
          deficit: 'Deficit',
          orderDemand: 'Customer order demand',
          balance: 'Balance',
          status: 'Status',
          minBalance: 'Min. balance',
          recommendedBalance: 'Rec. balance',
          standartTimePerUnit: 'Time standart per unit',
          count: 'My Quantity',
          orderFromProduction: 'Order from production',
          realBalance:
            'Actual balance taking into account planned shipments and planned production'
        },
        search: {
          placeholder: 'Search by article or name'
        },
        tooltip: {
          orderDemand: 'Customer order demand',
          minBalance: 'Minimum balance',
          recommendedBalance: 'Recommended balance',
          count: 'Quantity (def.=recommended quantity)',
          realBalance:
            'Actual balance taking into account planned shipments and planned production',
          orderNote: 'Order, note'
        },
        actions: {
          order: 'Order',
          note: 'Note'
        },

        status: {
          [statusWorkingsDeficit.notOrder]: 'Not ordered',
          [statusWorkingsDeficit.order]: 'ordered'
        }
      }
    }
  },
  startProduction: {
    title: 'Put into productin',
    table: {
      headers: {
        type: 'Type',
        designation: 'Designation',
        name: 'Name',
        quantityByCustomerOrders: 'Quantity by customer orders',
        recommendationForOrdering: 'Recommendation for ordering',
        myQuantity: 'My quantity'
      },
      placeholder: 'Search by number order',
      types: {
        [IzdType.cbed]: 'Assembly',
        [IzdType.detal]: 'Detal',
        [IzdType.product]: 'Product'
      }
    },
    blockTitle: {
      complectation: 'Complectation',
      description: 'Description/Designation'
    },
    buttons: {
      cancel: 'Cancel',
      intoProduction: 'Into production'
    }
  },
  functions: {
    copyToClipboard: {
      element: 'Element',
      message: 'was copied',
      error: 'Error whyile copying'
    }
  },
  orderComplit: {
    table: {
      headers: {
        dateShipment: 'Actual shipment date',
        numberShipment: '№ Shipment',
        buyer: 'Buyer',
        numberOrder: '№ Order and date',
        article: 'Article',
        name: 'Product name'
      },
      search: {
        placeholder: 'Search by order number or name'
      },
      tooltip: {
        note: 'Note',
        complectation: 'Complecation'
      },
      popover: {
        note: 'Note',
        complectation: 'Complecation'
      }
    }
  },
  recources: {
    [RecourcesEntityEnum.mat]: 'Material',
    [RecourcesEntityEnum.material]: 'Material',
    [RecourcesEntityEnum.instrument]: 'Tool',
    [RecourcesEntityEnum.inventary]: 'Inventary',
    [RecourcesEntityEnum.equipment]: 'Equipment'
  },
  userBlock: {
    subdivision: {
      [EnumSubdivision.Metaloworking]: 'Metalloworking',
      [EnumSubdivision.Assemble]: 'Assembly',
      [EnumSubdivision.Sclad]: 'Sclad'
    }
  }
};
