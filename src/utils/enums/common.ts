export enum ModuleInclude {
  cbed = 'cbed',
  detal = 'detal',
  document = 'document',
  material = 'material',
  techProcess = 'techProcess',
  mat_za_obj = 'mat_za_obj',
  user = 'user',
  product = 'product'
}

export enum InstansMaterial {
  all = 0,
  parts = 1,
  purchased = 2,
  consumable = 3
}

export enum ProductionOperationType {
  /**
   * Сборка (Assembly)
   * @type {string}
   */
  assembly = 'assembly',

  /**
   * Металлообработка (Metallurgy)
   * @type {string}
   */
  metalworking = 'metall'
}

export enum EntityTypes {
  detal = 'detal',
  cbed = 'cbed',
  product = 'product',
  material = 'material'
}
