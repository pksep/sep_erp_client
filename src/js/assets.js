export default function accessesFunction(path, accesses) {
  console.log('accesses', accesses);
  return true;

  // switch (path) {
  // 	case '/':
  // 		return true;
  // 	// PRODUCT
  // 	case '/product':
  // 		return accesses.product;
  // 	case '/product/edit/true':
  // 		return accesses.productaccesses.read || accesses.productaccesses.writeSomeone
  // 	case '/product/edit/false':
  // 		return accesses.productaccesses.read || accesses.productaccesses.writeSomeone
  // 	case '/createproduct' :
  // 		return accesses.productaccesses.writeSomeone
  // 	// FILEBASE
  // 	case '/filebase':
  // 		return accesses.baseFile;
  // 	// BASEMATERIAL
  // 	case '/basematerial':
  // 		return accesses.baseMaterial;
  // 	case '/material/add/edit':
  // 		return accesses.materialaccesses.read || accesses.materialaccesses.writeSomeone
  // 	case '/material/add/copy':
  // 		return accesses.materialaccesses.read || accesses.materialaccesses.writeSomeone
  // 	case '/material/add/create':
  // 		return accesses.materialaccesses.writeSomeone
  // 	// BASE BUYER
  // 	case '/basebuyer':
  // 		return accesses.baseBuyer;
  // 	case '/buyer/edit':
  // 		return accesses.buyeraccesses.read || accesses.buyeraccesses.writeSomeone
  // 	case '/buyer/create':
  // 		return accesses.buyeraccesses.writeSomeone
  // 	// BASE PROVIDER
  // 	case '/baseprovider':
  // 		return accesses.baseProvider;
  // 	case '/baseprovider/addedit/edit':
  // 		return accesses.provideraccesses.read || accesses.provideraccesses.writeSomeone
  // 	case '/baseprovider/addedit/add':
  // 		return accesses.provideraccesses.writeSomeone
  // 	// BASE TOOLS
  // 	case '/basetools':
  // 		return accesses.baseTools;
  // 	case '/instrument/edit/false':
  // 		return accesses.instrumentaccesses.read || accesses.instrumentaccesses.writeSomeone
  // 	case '/instrument/edit/true':
  // 		return accesses.instrumentaccesses.read || accesses.instrumentaccesses.writeSomeone
  // 	case '/instrument/add/create':
  // 		return accesses.instrumentaccesses.writeSomeone
  // 	// BASE  EQUIPMENT
  // 	case '/baseequipment':
  // 		return accesses.baseEquipment;
  // 	case '/equipment/edit/true':
  // 		return accesses.equipmentaccesses.read || accesses.equipmentaccesses.writeSomeone
  // 	case '/equipment/edit/false':
  // 		return accesses.equipmentaccesses.read || accesses.equipmentaccesses.writeSomeone
  // 	case '/equipment/add':
  // 		return accesses.equipmentaccesses.writeSomeone
  // 	// BASE DETAL
  // 	case '/basedetals':
  // 		return accesses.baseDetal;
  // 	case '/detal/edit/false':
  // 		return accesses.detalaccesses.read || accesses.detalaccesses.writeSomeone
  // 	case '/detal/edit/true':
  // 		return accesses.detalaccesses.read || accesses.detalaccesses.writeSomeone
  // 	case '/detal/add':
  // 		return accesses.detalaccesses.writeSomeone
  // 	// SCLAD
  // 	case '/sclad':
  // 		return accesses.sclad;
  // 	// BASE CBED
  // 	case '/cbed':
  // 		return accesses.baseCbed;
  // 	case '/cbed/edit/true':
  // 		return accesses.cbedaccesses.read || accesses.cbedaccesses.writeSomeone
  // 	case '/cbed/edit/false':
  // 		return accesses.cbedaccesses.read || accesses.cbedaccesses.writeSomeone
  // 	case '/cbed/create':
  // 		return accesses.cbedaccesses.writeSomeone
  // 	// ISSUE SHIPMENTS
  // 	case '/issueshipment':
  // 		return accesses.issueShipments;
  // 	// ASSEMBLY
  // 	case '/assembly':
  // 		return accesses.assembly;
  // 	// METALLOWORKING
  // 	case '/metalloworking':
  // 		return accesses.metalloworking;
  // 	// LIBRARY
  // 	case '/library':
  // 		return accesses.linrary;
  // 	// RESULT WORK
  // 	case '/resultwork':
  // 		return accesses.workResult;
  // 	// ISSUES
  // 	case '/issues':
  // 		return accesses.issue;
  // 	// НАСТРОЙКИ
  // 	case '/settings':
  // 		return accesses.settingsaccesses.read;
  // 	case '/employee':
  // 		return accesses.settingsaccesses.users
  // 	case '/edizm':
  // 		return accesses.settingsaccesses.edizm
  // 	case '/Materials':
  // 		return accesses.settingsaccesses.baseMat
  // 	case '/pokdet':
  // 		return accesses.settingsaccesses.basePokDet
  // 	case '/rashmat':
  // 		return accesses.settingsaccesses.baseRash
  // 	case '/opertechproc':
  // 		return accesses.settingsaccesses.operation
  // 	case '/instrosn':
  // 		return accesses.settingsaccesses.baseTools
  // 	case '/baseoborud':
  // 		return accesses.settingsaccesses.baseEquipment
  // 	case '/basetech':
  // 		return accesses.settingsaccesses.baseTech
  // 	case '/diffsklad':
  // 		return accesses.settingsaccesses.deficit
  // 	case '/uthetwtime':
  // 		return accesses.settingsaccesses.workTime
  // 	case '/rolesuser':
  // 			return accesses.settingsaccesses.rols
  // 	case '/dolznuser':
  // 		return accesses.settingsaccesses.dolzn
  // 	case '/libbarysetting':
  // 		return accesses.settingsaccesses.library
  // 	case '/pricehors':
  // 		return accesses.settingsaccesses.priceHors
  // 	case '/savebasedata':
  // 		return accesses.settingsaccesses.baseData
  // 	case '/employee/edit/edit':
  // 		return accesses.usersListaccesses.writeYour || accesses.usersListaccesses.writeSomeone
  // 	case '/employee/edit/add':
  // 		return accesses.usersListaccesses.writeYour || accesses.usersListaccesses.writeSomeone
  // 	default:
  // 		return true;
  // }
}
