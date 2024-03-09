export default function accessesFunction(path, accesses) {
  console.log('accesses in function ', accesses);

  switch (path) {
    case '/':
      return true;
    // PRODUCT
    case '/product':
      return accesses.baseProduct.read;
    case '/product/edit/true' || '/product/edit/false' || '/createproduct':
      return accesses.baseProduct.changeEverything;
    // FILEBASE
    case '/filebase':
      return accesses.baseFile.read && accesses.baseFile.changeEverything;
    // BASEMATERIAL
    case '/basematerial' || '/material/add/copy':
      return accesses.baseMaterial.read;
    case '/material/add/edit' || '/material/add/create':
      return accesses.baseMaterial.changeEverything;
    // BASE BUYER
    case '/basebuyer':
      return accesses.baseBuyer.read;
    case '/buyer/edit' || '/buyer/create':
      return accesses.baseBuyer.changeEverything;
    // BASE PROVIDER
    case '/baseprovider':
      return accesses.baseProvider.read;
    case '/baseprovider/addedit/edit' || '/baseprovider/addedit/add':
      return accesses.baseProvider.changeEverything;
    // BASE TOOLS
    case '/basetools':
      return accesses.baseTools.read;
    case '/instrument/edit/false' ||
      '/instrument/edit/true' ||
      '/instrument/add/create':
      return accesses.baseTools.changeEverything;
    // BASE  EQUIPMENT
    case '/baseequipment':
      return accesses.baseEquipment.read;
    case '/equipment/edit/true' || '/equipment/edit/false' || '/equipment/add':
      return accesses.baseEquipment.changeEverything;
    // BASE DETAL
    case '/basedetals':
      return accesses.baseDetal.read;
    case '/detal/edit/false' || '/detal/edit/true' || '/detal/add':
      return accesses.baseDetal.changeEverything;
    // SCLAD
    case '/sclad':
      return accesses.sclad.read;
    case '/deficitizd':
      return accesses.sclad.childrens.deficitProduction.read;
    case '/deficitcbed':
      return accesses.sclad.childrens.deficitCbed.read;
    case '/deficitdetal':
      return accesses.sclad.childrens.deficitDetal.read;
    case '/ostatokprod':
      return accesses.sclad.childrens.residuals.read;
    case '/revision':
      return accesses.sclad.childrens.revision.read;
    case '/movement-object':
      return accesses.sclad.childrens.movement.read;
    case '/ostatolmat':
      return accesses.sclad.childrens.residualsMaterial.read;
    case '/deficitmaterial':
      return accesses.sclad.childrens.movement.read;
    case '/ordersuppliers':
      return accesses.sclad.childrens.orderingSuppliers.read;
    case '/ordertoway':
      return accesses.sclad.childrens.orderedWay.read;
    case '/ordercomplit':
      return accesses.sclad.childrens.ordersShipped.read;
    case '/metalloworkingsclad':
      return accesses.sclad.childrens.stockOrderMetalworking.read;
    case '/assemblysclad':
      return accesses.sclad.childrens.stockOrderAssembly.read;
    case '/consumptionall':
      return accesses.sclad.childrens.averageConsumption.read;
    case '/comingsclad':
      return accesses.sclad.childrens.receiptsWarehouseForSuppliersAndProduction
        .read;
    case '/consumptionsclad':
      return accesses.sclad.childrens.warehouseConsumption.read;
    case '/movingorder':
      return accesses.sclad.childrens.relocation.read;
    case '/scladtrash':
      return accesses.sclad.childrens.wasteStorage.read;
    case '/issuetopull':
      return accesses.sclad.childrens.shippingTasks.read;
    case '/defmatplan':
      return accesses.sclad.childrens.materialDeficitOnPlanMO.read;
    case '/defmatplanass':
      return accesses.sclad.childrens.materialDeficitOnPlanAssembly.read;
    case '/cuttingcircle':
      return accesses.sclad.childrens.circleProfileCutting.read;
    case '/cuttinglist':
      return accesses.sclad.childrens.sheetCutting.read;
    case '/complectmetall':
      return accesses.sclad.childrens.metalworkingPackage.read;
    case '/completcbed':
      return accesses.sclad.childrens.completionCbedPlan.read;
    case '/complectizd':
      return accesses.sclad.childrens.completionProductPlan.read;
    // BASE CBED
    case '/cbed':
      return accesses.baseCbed.read;
    case '/cbed/edit/true' || '/cbed/edit/false' || '/cbed/create':
      return accesses.baseCbed.changeEverything;
    // ISSUE SHIPMENTS
    case '/issueshipment':
      return accesses.issueShipments.read;
    // ASSEMBLY
    case '/assembly':
      return accesses.assembly.read;
    // METALLOWORKING
    case '/metalloworking':
      return accesses.metalloworking.read;
    // LIBRARY
    case '/library':
      return accesses.library.read;
    // RESULT WORK
    case '/resultwork':
      return accesses.workResult.read;
    // ISSUES
    case '/issues':
      return accesses.issue.read;
    // НАСТРОЙКИ
    case '/settings':
      return accesses.settings.read;
    case '/employee':
      return accesses.settings.childrens.employees.read;
    case '/edizm':
      return true;
    case '/materials':
      return accesses.settings.childrens.material.read;
    case '/opertechproc':
      return accesses.settings.childrens.operations.read;
    case '/instrosn':
      return accesses.settings.childrens.toolsAndAccessories.read;
    case '/baseoborud':
      return accesses.settings.childrens.equipment.read;
    case '/basetech':
      return accesses.settings.childrens.nonProductionEquipmentAndInventory
        .read;
    case '/diffsklad':
      return accesses.settings.childrens.deficit.read;
    case '/uthetwtime':
      return accesses.settings.childrens.timeTracking.read;
    case '/rolesuser':
      return accesses.settings.childrens.roles.read;
    case '/dolznuser':
      return accesses.settings.childrens.positionEmployees.read;
    case '/libbarysetting':
      return accesses.settings.childrens.libraryChapter.read;
    case '/pricehors':
      return accesses.settings.childrens.normHours.read;
    case '/employee/edit/edit':
      return (
        accesses.usersListaccesses.writeYour ||
        accesses.usersListaccesses.writeSomeone
      );
    case '/employee/edit/add':
      return (
        accesses.usersListaccesses.writeYour ||
        accesses.usersListaccesses.writeSomeone
      );
    default:
      return true;
  }
}
