import { describe, expect, it, mock } from 'bun:test';
import { readFileSync } from 'node:fs';
import { parse } from '@vue/compiler-sfc';
import ts from 'typescript';
import { computed, reactive } from 'vue';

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
