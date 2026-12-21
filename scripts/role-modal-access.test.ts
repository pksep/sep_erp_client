import { describe, expect, it, mock } from 'bun:test';
import { readFileSync } from 'node:fs';
import { parse } from '@vue/compiler-sfc';
import ts from 'typescript';
import { computed, reactive } from 'vue';
import {
  BadRequestError,
  ForbiddenError,
  InternalServerError,
  isClientError,
  isForbiddenError,
  isHttpError
} from '@pksep/reqi';
import {
  getDeficitViewPermission,
  WAREHOUSE_SUPPLIER_ORDERS_PERMISSIONS
} from '../src/utils/permissions/permission-policies';
import { buildSpecificationGroups, EnumStatusOrder, IzdType } from '@pksep/zod-shared';
import { getSafeApiErrorMessage } from '../src/utils/api/api-error-message';
import { API_ERROR_MESSAGES } from '../src/utils/constants/api-error-messages';
import { isAbortError } from '../src/utils/helpers/is-abort-error';

/** Загружает реальный initializer из SFC для проверки с контролируемыми API. */
function initializer(path: string, name: string, dependencies: Record<string, unknown>) {
  const source = readFileSync(new URL(`../src/${path}`, import.meta.url), 'utf8');
  const { descriptor, errors } = parse(source);
  expect(errors).toEqual([]);
  const script = descriptor.scriptSetup!.content;
  const ast = ts.createSourceFile(path, script, ts.ScriptTarget.Latest, true);
  let expression = '';
  ast.forEachChild(node => {
    if (!ts.isVariableStatement(node)) return;
    for (const declaration of node.declarationList.declarations) {
      if (declaration.name.getText(ast) === name) {
        expression = declaration.initializer!.getText(ast);
      }
    }
  });
  expect(expression).not.toBe('');
  const compiled = ts.transpile(`const result = ${expression};`, {
    target: ts.ScriptTarget.ES2022
  });
  return new Function(...Object.keys(dependencies), `${compiled}\nreturn result;`)(...Object.values(dependencies));
}

describe('role restrictions on shared modals', () => {
  it('keeps supplier archive disabled by role and by delivery state independently', () => {
    const access = reactive({ allowed: false });
    const state = reactive({
      selectedDelivery: { id: 1, ban: false, status_computed: EnumStatusOrder.ordered }
    });
    const permissionsStore = {
      canRequirement: (permission: unknown) => {
        expect(permission).toEqual(WAREHOUSE_SUPPLIER_ORDERS_PERMISSIONS.archive);
        return access.allowed;
      }
    };
    const disabled = initializer('components/Company/ModalCompany.vue', 'isDisabledArchiveDelivery', {
      computed, state, permissionsStore, WAREHOUSE_SUPPLIER_ORDERS_PERMISSIONS, EnumStatusOrder
    });
    expect(disabled.value).toBe(true);
    access.allowed = true;
    expect(disabled.value).toBe(false);
    state.selectedDelivery.ban = true;
    expect(disabled.value).toBe(true);
    state.selectedDelivery.ban = false;
    state.selectedDelivery.id = 0;
    expect(disabled.value).toBe(true);
    state.selectedDelivery.id = 1;
    access.allowed = false;
    expect(disabled.value).toBe(true);
  });

  it('does not archive if permission was revoked while confirmation was open', async () => {
    const state = { selectedDelivery: { id: 1 }, deliveryBanDialogOpen: true };
    const fetchBannedDelivery = mock(async () => null);
    const archive = initializer('components/Company/ModalCompany.vue', 'banDelivery', {
      state, fetchBannedDelivery, WAREHOUSE_SUPPLIER_ORDERS_PERMISSIONS,
      permissionsStore: { canRequirement: () => false }
    });
    await archive();
    expect(fetchBannedDelivery).not.toHaveBeenCalled();
    expect(state.deliveryBanDialogOpen).toBe(false);
  });

  it('connects the visible delivery archive button to the shared permission tooltip', () => {
    const source = readFileSync(new URL('../src/components/Company/ModalCompany.vue', import.meta.url), 'utf8');
    const button = source.match(/<YButton\b[^>]*Buttons-ArchiveDelivery[^>]*>/)?.[0];
    expect(button).toBeDefined();
    expect(button).toMatch(/v-permission-disabled="\s*WAREHOUSE_SUPPLIER_ORDERS_PERMISSIONS\.archive\s*"/);
    expect(button).not.toContain('v-if');
  });

  it('notifies about a failed detail request and keeps the editor closed until a successful load', async (): Promise<void> => {
    const state = { loader: false, isFetchError: false };
    const showMessage = mock();
    const getDetal = mock(async (): Promise<void> => {
      expect(state.loader).toBe(true);
      expect(state.isFetchError).toBe(false);
    });
    const load = initializer('views/Detal/EditDetal.vue', 'loadDetal', {
      state,
      getDetal,
      showMessage,
      isAbortError,
      isClientError,
      isForbiddenError,
      isHttpError,
      getSafeApiErrorMessage,
      ApiFetchError: TypeError,
      API_ERROR_MESSAGES
    });

    // Проверяем текст запроса, сетевой сбой и ошибку чтения через POST.
    const failures = [
      [
        new BadRequestError('Не удалось получить деталь'),
        'Не удалось получить деталь'
      ],
      [
        new InternalServerError(API_ERROR_MESSAGES.SAVE_RESULT_UNKNOWN),
        API_ERROR_MESSAGES.LOAD_FAILED
      ],
      [new TypeError('Failed to fetch'), API_ERROR_MESSAGES.NETWORK_ERROR]
    ] as const;

    for (const [error, message] of failures) {
      showMessage.mockClear();
      getDetal.mockRejectedValueOnce(error);

      await load(12);

      expect(state).toEqual({ loader: false, isFetchError: true });
      expect(showMessage).toHaveBeenCalledTimes(1);
      expect(showMessage).toHaveBeenCalledWith('', message, 'e');
    }

    // Ответ 403 уже показывает общий обработчик, отменённый запрос уведомлений не создаёт.
    showMessage.mockClear();
    for (const error of [
      new ForbiddenError('Forbidden'),
      new DOMException('Aborted', 'AbortError')
    ]) {
      getDetal.mockRejectedValueOnce(error);

      await load(12);

      expect(state).toEqual({ loader: false, isFetchError: true });
      expect(showMessage).not.toHaveBeenCalled();
    }

    await load(12);

    expect(state).toEqual({ loader: false, isFetchError: false });
    expect(showMessage).not.toHaveBeenCalled();
    expect(getDetal).toHaveBeenLastCalledWith(12);

    const source = readFileSync(
      new URL('../src/views/Detal/EditDetal.vue', import.meta.url),
      'utf8'
    );
    expect(source).toMatch(/<Creator[\s\S]*?v-else-if="!state.isFetchError"/);
    expect(source).not.toContain('EditDetal-FetchError');
    expect(source).toContain('await loadDetal(Number(to.params?.id))');
  });

  it('stops the short-deficit loader after a failed component request', async () => {
    const state = { loader: false };
    const failure = new Error('Forbidden');
    const load = initializer('components/Sclad/Complect/ModalsDeficit/ModalDeficitForObject.vue', 'init', {
      canViewDeficit: { value: true }, props: { assembleId: 1 }, state,
      loadAssembly: async () => true,
      loadComplectations: async () => { throw failure; }
    });
    await expect(load()).rejects.toBe(failure);
    expect(state.loader).toBe(false);
  });

  it.each([
    [IzdType.product, 'warehouse.product-deficit'],
    [IzdType.cbed, 'warehouse.cbed-deficit'],
    [IzdType.detal, 'warehouse.detal-deficit']
  ])('uses the matching deficit view for %s', (type, resource) => {
    expect(getDeficitViewPermission(type as IzdType)).toEqual({ resource, action: 'view' });
  });

  it.each(['ModalDeficitForObject', 'ModalDeepDeficitForObject'])('%s does not load when its deficit is forbidden', async name => {
    const load = initializer(`components/Sclad/Complect/ModalsDeficit/${name}.vue`, 'init', {
      canViewDeficit: { value: false }
    });
    await load();
  });

  it('keeps warehouse assembly footer visible and gates archive separately', () => {
    const source = readFileSync(new URL('../src/views/Sclad/AssemblySclad/AssemblySclad.vue', import.meta.url), 'utf8');
    const footer = source.match(/<div\s+class="assembly__buttons no-print"[\s\S]*?<\/div>/)?.[0];
    expect(footer).toBeDefined();
    expect(footer).not.toMatch(/v-if|v-show/);
    expect(footer).toContain('WAREHOUSE_ASSEMBLY_ORDERS_PERMISSIONS.archive');
    expect(footer).toContain('Button-ExportToExcel');
    expect(footer).toContain('Button-Archive');
  });

  it('uses the same orders policy for the product-deficit menu and demand cell', () => {
    const policy = { anyOf: [{ resource: 'production.tasks', action: 'view' }] };
    const emitOpenOrder = mock();
    const getOptions = initializer('components/Sclad/DeficitIzd/DeficitIzdTable.vue', 'getPopoverOption', {
      ORDERS_LIST_VIEW_POLICY: policy, $tt: key => key, emitOpenOrder
    });
    const product = { id: 9 };
    const options = getOptions(product);
    expect(options[0].permission).toBe(policy);
    options[0].function();
    expect(emitOpenOrder).toHaveBeenCalledWith(product);
    const source = readFileSync(new URL('../src/components/Sclad/DeficitIzd/DeficitIzdTable.vue', import.meta.url), 'utf8');
    expect(source).toMatch(/v-permission-disabled="ORDERS_LIST_VIEW_POLICY"[\s\S]*?@click="handleClickOnDemand\(product\)"/);
  });

  it.each([false, true])('uses create/update for board save according to mode (%s)', edit => {
    const permissions = { create: { action: 'create' }, update: { action: 'update' } };
    const permission = initializer('views/TaskBoard/ModalBoard.vue', 'boardSavePermission', {
      computed, isEditMode: { value: edit }, PROJECTS_PERMISSIONS: permissions
    });
    expect(permission.value).toBe(edit ? permissions.update : permissions.create);
  });

  it('loads shipment composition without querying the product catalog and preserves quantities', async () => {
    const state = { openModal: false, loader: false, isFetchError: false, tableSpecification: [] };
    const fetchShipmentComplectation = mock(async () => ({ product: {
      listCbed: [{ id: 2, quantity: 3 }, { id: 3, quantity: 0 }], listDetal: [], listPokDet: [], materialList: []
    } }));
    const load = initializer('components/IssueShipment/ModalShipmentComplect.vue', 'init', {
      state, props: { shipment: { id: 15, kol: 4 } },
      permissionsStore: { canRequirement: () => true }, SHIPMENT_COMPLECTATION_VIEW_POLICY: {},
      fetchShipmentComplectation, useSpecificationItems: buildSpecificationGroups
    });
    await load();
    expect(fetchShipmentComplectation).toHaveBeenCalledWith(15);
    expect(state.tableSpecification[0]).toMatchObject({ entities: [{ id: 2, quantity: 12 }] });
    expect(state.tableSpecification[0].entities).toHaveLength(1);
    expect(state.openModal).toBe(true);
    expect(state.loader).toBe(false);
    expect(state.isFetchError).toBe(false);
  });

  it('leaves a retryable shipment modal after a failed request and stops the loader', async () => {
    const state = { openModal: false, loader: false, isFetchError: false };
    const load = initializer('components/IssueShipment/ModalShipmentComplect.vue', 'init', {
      state, props: { shipment: { id: 15 } }, permissionsStore: { canRequirement: () => true },
      SHIPMENT_COMPLECTATION_VIEW_POLICY: {}, fetchShipmentComplectation: async () => { throw new Error('403'); }
    });
    await load();
    expect(state).toEqual({ openModal: true, loader: false, isFetchError: true });
  });

  it('does not open forbidden full specification from shipment composition', () => {
    const state = { showComplectModal: false };
    const open = initializer('components/IssueShipment/ModalShipmentComplect.vue', 'openModalComplect', {
      state, permissionsStore: { canRequirement: () => false }, PRODUCTS_VIEW_PERMISSION: {}
    });
    open();
    expect(state.showComplectModal).toBe(false);
  });

  it.each(['cbed', 'detal', 'material'])('blocks %s card from shipment specification without catalog view', type => {
    const state = { parametrs: {}, isShowCbedModal: false, isShowDetalModal: false };
    const open = initializer('components/Specification/TableSpecification.vue', 'clickFn', {
      state, canViewCatalogEntity: () => false
    });
    open(type, 1);
    expect(state).toEqual({ parametrs: {}, isShowCbedModal: false, isShowDetalModal: false });
  });

  it('initializes the detail editor with its workpiece without a material-directory request', async () => {
    const material = { id: 56, name: 'Заготовка', typeMaterial: { characteristics: {} } };
    const state = {
      entity: {},
      getOneSelectDetal: {
        id: 12, characteristic: [], mat_zag: 56, mat_za_obj: material,
        mat_zag_zam: 57, materials: [{ id: 57 }]
      }
    };
    const getOneDetalTechProcess = mock(async () => ({ techProcesses: { id: 8 } }));
    const load = initializer('views/Detal/EditDetal.vue', 'updateForEditDetal', {
      state, detalStore: { getOneDetalTechProcess }
    });
    await load();
    expect(state.entity).toMatchObject({
      matZag: material, matZagZam: { id: 57 }, techProcesses: { id: 8 }
    });
    expect(getOneDetalTechProcess).toHaveBeenCalledWith(12);
  });

  it('does not reset the workpiece before opening a forbidden material picker', () => {
    const state = { openBanDialog: false, resetMaterial: null };
    const reset = initializer('components/Editor/CharacteristicBlanksTable.vue', 'getClearMaterial', {
      state, permissionsStore: { canRequirement: () => false },
      CATALOG_MATERIALS_PERMISSIONS: { view: {} }
    });
    reset('main');
    expect(state).toEqual({ openBanDialog: false, resetMaterial: null });
  });

  it('updates disabled menu items reactively without hiding them', () => {
    const access = reactive({ allowed: false });
    const permission = { resource: 'production.tasks', action: 'view', reason: 'Нет прав' };
    const options = [{ value: 'Заказы', permission, function: mock() }];
    const result = initializer('UI/ActionPopover/ActionPopover.vue', 'availableOptions', {
      computed,
      props: { options },
      permissionsStore: { canRequirement: () => access.allowed }
    });
    expect(result.value).toHaveLength(1);
    expect(result.value[0].disabled).toBe(true);
    expect(result.value[0].disabledReason).toBe('Нет прав');
    access.allowed = true;
    expect(result.value[0].disabled).toBe(false);
    options[0].function();
    expect(options[0].function).toHaveBeenCalledTimes(1);
  });

  it('does not call a forbidden menu action', () => {
    const emit = mock();
    const action = mock();
    const click = initializer('UI/ActionPopover/ActionPopover.vue', 'handleOptionClick', {
      emit,
      permissionsStore: { canRequirement: () => false }
    });
    click({ function: action, disabled: false, permission: {} });
    expect(action).not.toHaveBeenCalled();
    expect(emit).not.toHaveBeenCalled();
  });

  it.each([false, true])('keeps profile initialized when role directory is forbidden (request allowed: %s)', async allowed => {
    const setStageData = mock();
    const fetchRoles = mock(async () => { throw { status: 403 }; });
    const state = { roles: [{ id: 1 }] };
    const load = initializer('components/Users/UsersBlock.vue', 'loadUsersBlockData', {
      state,
      canViewRoleOptions: { value: allowed },
      rolesStore: { fetchRoles },
      setStageData,
      isAbortError: () => false,
      isForbiddenError: () => true
    });
    await load();
    expect(setStageData).toHaveBeenCalledTimes(1);
    expect(state.roles).toEqual([]);
    expect(fetchRoles).toHaveBeenCalledTimes(allowed ? 1 : 0);
  });

  it('does not query catalog data for orders when catalog view is forbidden', async () => {
    const state = { izdels: {} };
    const load = initializer('components/Sclad/ModalShipmentsToIzed.vue', 'loadEntityInfo', {
      state,
      props: { type: 'detal' },
      canViewCatalogEntity: () => false
    });
    await load();
    expect(state.izdels).toBeNull();
  });

  it.each(['cbed', 'product', 'detal'])('keeps %s orders open when catalog view is forbidden', async type => {
    const state = { izdels: null, loader: false, isMainFetchError: false };
    const destroyModalF = mock();
    const loadOrdersSummary = mock(async () => {});
    const load = initializer('components/Sclad/ModalShipmentsToIzed.vue', 'computedShipments', {
      state, props: { type }, permissionsStore: { canRequirement: () => true },
      ORDERS_LIST_VIEW_POLICY: {}, destroyModalF,
      loadEntityInfo: async () => {}, canViewCatalogEntity: () => false,
      EntityTypes: { material: 'material' }, getEmptyOrdersSummaryTotals: () => ({}),
      loadOrdersSummary
    });
    await load();
    expect(destroyModalF).not.toHaveBeenCalled();
    expect(state.loader).toBe(false);
    expect(state.isMainFetchError).toBe(false);
    expect(loadOrdersSummary).toHaveBeenCalledTimes(1);
  });

  it('blocks orders before loading when no order section is permitted', async () => {
    const destroyModalF = mock();
    const load = initializer('components/Sclad/ModalShipmentsToIzed.vue', 'computedShipments', {
      permissionsStore: { canRequirement: () => false }, ORDERS_LIST_VIEW_POLICY: {}, destroyModalF
    });
    await load();
    expect(destroyModalF).toHaveBeenCalledTimes(1);
  });

  it('does not request production summary without task view', async () => {
    const fetchOrdersSummaryByEntity = mock();
    const load = initializer('components/Sclad/ModalShipmentsToIzed.vue', 'loadOrdersSummary', {
      permissionsStore: { canRequirement: () => false },
      PRODUCTION_TASKS_VIEW_PERMISSION: {},
      fetchOrdersSummaryByEntity
    });
    await load();
    expect(fetchOrdersSummaryByEntity).not.toHaveBeenCalled();
  });

  it.each(['ExecutiveContent', 'ExecutiveEquipment', 'ExecutiveTableNew'])('%s blocks parent task entry and handler', name => {
    const source = readFileSync(new URL(`../src/components/ProductionTask/${name}.vue`, import.meta.url), 'utf8');
    expect(source).toMatch(/value: 'ПЗ по родителям',[\s\S]*?disabled: !permissionsStore.canRequirement\([\s\S]*?PRODUCTION_TASKS_VIEW_PERMISSION/);
    const state = { isShowPTByParentModal: false };
    const open = initializer(`components/ProductionTask/${name}.vue`, 'openModalPTByParents', {
      state,
      permissionsStore: { canRequirement: () => false },
      PRODUCTION_TASKS_VIEW_PERMISSION: {}
    });
    open({ entityId: 1, type: 'detal' });
    expect(state.isShowPTByParentModal).toBe(false);
  });
});
