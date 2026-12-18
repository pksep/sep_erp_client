import { describe, expect, it } from 'bun:test';
import { readFileSync } from 'node:fs';
import { compileScript, parse } from '@vue/compiler-sfc';
import ts from 'typescript';
import { computed, ref } from 'vue';
import type { IUserFeatureAccessSnapshot } from '../src/stores/interfaces/permissions/interface';
import type {
  IUserFeatureAccessPageHarness,
  IUserFeatureAccessTestApi,
  IUserFeatureAccessTestContext,
  IUserFeatureAccessTestPermissionStore,
  IUserFeatureAccessTestTour
} from './interface/user-feature-access-test.interface';

const source = readFileSync(
  new URL('../src/views/Settings/UserFeatureAccessPage.vue', import.meta.url),
  'utf8'
);
const { descriptor, errors } = parse(source);

/** Исполняет реальный script setup страницы с изолированным API вместо ERP. */
const createPage = (allowed = true): IUserFeatureAccessTestContext => {
  // Используем те же Vue ref/computed, что и страница, без браузера и рабочей БД.
  expect(errors).toEqual([]);
  compileScript(descriptor, { id: 'chat-roles-test' });

  const access = ref(allowed);
  const readCount = ref(0);
  const reply = ref<IUserFeatureAccessSnapshot>({
    revision: 7,
    users: [
      {
        userId: 1,
        tabel: '001',
        initial: 'Перов Давид',
        features: ['chat.ai']
      },
      {
        userId: 2,
        tabel: '038',
        initial: 'Абрамов Илья',
        features: ['chat.clients']
      }
    ]
  });
  const savedPayloads: IUserFeatureAccessTestContext['savedPayloads'] = [];
  const messages: string[] = [];
  const api: IUserFeatureAccessTestApi = {
    getUserFeatureAccess: async (): Promise<IUserFeatureAccessSnapshot> => {
      readCount.value += 1;

      return reply.value;
    },
    updateUserFeatureAccess: async payload => {
      savedPayloads.push(payload);

      return reply.value;
    }
  };

  // Удаляем только импорты: вычисления, обработчики и сохранение остаются реальными.
  const ast = ts.createSourceFile(
    'page.ts',
    descriptor.scriptSetup!.content,
    ts.ScriptTarget.Latest,
    true
  );
  const executable = ast.statements
    .filter(statement => !ts.isImportDeclaration(statement))
    .map(statement => statement.getText(ast))
    .join('\n');
  const compiled = ts.transpile(executable, { target: ts.ScriptTarget.ES2022 });
  const initialize: (
    dependencies: Record<string, unknown>
  ) => IUserFeatureAccessPageHarness = new Function(
    'dependencies',
    `const { computed, ref, defineOptions, onMounted, useAuthorizationApi, usePermissionsStore, useTour, userFeatureAccessPageTour, showMessage } = dependencies;
    ${compiled}
    return { snapshot, loading, saving, searchInput, filteredUsers, pendingChanges, selectionDisabled, saveDisabled, applySnapshot, handleSearch, setUserFeatures, loadAccess, saveChanges };`
  );
  const page = initialize({
    computed,
    ref,
    defineOptions: (): void => {},
    onMounted: (): void => {},
    useAuthorizationApi: (): IUserFeatureAccessTestApi => api,
    usePermissionsStore: (): IUserFeatureAccessTestPermissionStore => ({
      can: (resource: string, action: string): boolean => {
        expect([resource, action]).toEqual(['settings.chat-access', 'update']);

        return access.value;
      }
    }),
    useTour: (): IUserFeatureAccessTestTour => ({
      startThisTour: (): void => {}
    }),
    userFeatureAccessPageTour: [],
    showMessage: (_title: string, message: string): void => {
      messages.push(message);
    }
  });
  page.applySnapshot(reply.value);

  return { page, access, reply, api, savedPayloads, messages, readCount };
};

describe('chat roles standard table and personal permissions', () => {
  it('uses the standard table, search and native multi-select with a bottom save button', () => {
    const template = descriptor.template!.content;
    expect(template.match(/<YTableTh\b/g)).toHaveLength(3);
    expect(template).toContain('Разрешение');
    expect(template).toMatch(/<template #search>[\s\S]*?<YSearch/);
    expect(template).toContain('<YBaseFilter');
    expect(template).toContain(':model-value="user.features"');
    expect(template).toContain(
      '@update:model-value="setUserFeatures(user.userId, $event)"'
    );
    expect(template).toContain('is-posible-to-clear');
    expect(template).toContain('is-show-mini-options');
    expect(template).not.toMatch(
      /YCheckbox|YFilterTag|<input|Разрешить AI|Запретить AI|Разрешить клиентов|Запретить клиентов|__description|__notice/
    );
    expect(template.indexOf('UserFeatureAccess-Save')).toBeGreaterThan(
      template.indexOf('</YTable>')
    );
    expect(template).toContain(':disabled="selectionDisabled"');
    expect(template).toContain(':disabled="saveDisabled"');
  });

  it('does not replace the ready-made multi-select header or override its internal styles', () => {
    const template = descriptor.template!.content;
    expect(template).toMatch(/<YBaseFilter\b[^>]*\/>/);
    expect(template).not.toMatch(/<template #header>|<YBadges|<YIcon/);
    expect(source).not.toMatch(/__chips|__permissions|filter__header/);
  });

  it('renames the page, settings card and route title without changing the access resource', () => {
    const settings = readFileSync(
      new URL('../src/views/Settings.vue', import.meta.url),
      'utf8'
    );
    const routes = readFileSync(
      new URL('../src/router/routes/settings/settings.ts', import.meta.url),
      'utf8'
    );
    expect(source).toContain('<template #title>Роли чата</template>');
    expect(settings).toContain('<template #default>Роли чата</template>');
    expect(routes).toMatch(
      /path: 'chat-access',[\s\S]*?title: 'Роли чата',[\s\S]*?resource: 'settings.chat-access', action: 'view'/
    );
  });

  it('keeps both selected permissions rather than treating all options as an empty filter', () => {
    const { page, savedPayloads } = createPage();
    page.setUserFeatures(1, ['chat.ai', 'chat.clients']);
    expect(page.snapshot.value.users[0].features).toEqual([
      'chat.ai',
      'chat.clients'
    ]);
    expect(page.pendingChanges.value).toEqual([
      { userId: 1, feature: 'chat.clients', allowed: true }
    ]);
    expect(page.snapshot.value.users[1].features).toEqual(['chat.clients']);
    expect(savedPayloads).toEqual([]);
  });

  it('removes an individual permission, then all permissions, without affecting another employee', () => {
    const { page } = createPage();
    page.setUserFeatures(1, ['chat.ai', 'chat.clients']);
    page.setUserFeatures(1, ['chat.clients']);
    expect(page.pendingChanges.value).toEqual([
      { userId: 1, feature: 'chat.ai', allowed: false },
      { userId: 1, feature: 'chat.clients', allowed: true }
    ]);
    page.setUserFeatures(1, []);
    expect(page.pendingChanges.value).toEqual([
      { userId: 1, feature: 'chat.ai', allowed: false }
    ]);
    expect(page.snapshot.value.users[1].features).toEqual(['chat.clients']);
  });

  it('saves the call permission when supported and keeps the existing permissions', async () => {
    const { page, reply, savedPayloads } = createPage();
    page.setUserFeatures(1, ['chat.ai', 'chat.calls']);
    expect(page.pendingChanges.value).toEqual([]);

    page.applySnapshot({ ...reply.value, callsAvailable: true });
    page.setUserFeatures(1, ['chat.ai', 'chat.calls']);
    expect(page.pendingChanges.value).toEqual([
      { userId: 1, feature: 'chat.calls', allowed: true }
    ]);
    expect(page.snapshot.value.users[1].features).toEqual(['chat.clients']);
    await page.saveChanges();
    expect(savedPayloads[0].changes).toEqual([
      { userId: 1, feature: 'chat.calls', allowed: true }
    ]);
  });

  it('ignores unknown employees, scalar values and unknown or duplicated feature codes', () => {
    const { page } = createPage();
    page.setUserFeatures(999, []);
    page.setUserFeatures(1, 'chat.clients');
    expect(page.pendingChanges.value).toEqual([]);
    page.setUserFeatures(1, [
      'chat.ai',
      'chat.ai',
      'settings.roles',
      'chat.clients'
    ]);
    expect(page.snapshot.value.users[0].features).toEqual([
      'chat.ai',
      'chat.clients'
    ]);
  });

  it('leaves the original server snapshot intact while editing', () => {
    const { page, reply } = createPage();
    page.setUserFeatures(1, []);
    expect(reply.value.users[0].features).toEqual(['chat.ai']);
    expect(reply.value.revision).toBe(7);
  });

  it.each(['loading', 'saving'] as const)('blocks changes while %s', state => {
    const { page } = createPage();
    page[state].value = true;
    page.setUserFeatures(1, []);
    expect(page.selectionDisabled.value).toBe(true);
    expect(page.saveDisabled.value).toBe(true);
    expect(page.pendingChanges.value).toEqual([]);
  });

  it('blocks editing and saving for a view-only user', async () => {
    const { page, savedPayloads } = createPage(false);
    page.setUserFeatures(1, []);
    await page.saveChanges();
    expect(page.pendingChanges.value).toEqual([]);
    expect(savedPayloads).toEqual([]);
    expect(page.selectionDisabled.value).toBe(true);
  });

  it('blocks saving if update was revoked after editing', async () => {
    const { page, access, savedPayloads } = createPage();
    page.setUserFeatures(1, []);
    access.value = false;
    await page.saveChanges();
    expect(savedPayloads).toEqual([]);
  });

  it('does not send a request for unchanged or restored selections', async () => {
    const { page, savedPayloads } = createPage();
    await page.saveChanges();
    page.setUserFeatures(1, []);
    page.setUserFeatures(1, ['chat.ai']);
    await page.saveChanges();
    expect(savedPayloads).toEqual([]);
    expect(page.saveDisabled.value).toBe(true);
  });

  it('saves only the actual changes with the same revision contract', async () => {
    const { page, reply, savedPayloads, messages } = createPage();
    page.setUserFeatures(1, ['chat.ai', 'chat.clients']);
    reply.value = { revision: 8, users: page.snapshot.value.users };
    await page.saveChanges();
    expect(savedPayloads).toEqual([
      {
        revision: 7,
        changes: [{ userId: 1, feature: 'chat.clients', allowed: true }]
      }
    ]);
    expect(page.snapshot.value.revision).toBe(8);
    expect(page.pendingChanges.value).toEqual([]);
    expect(page.saving.value).toBe(false);
    expect(messages).toEqual(['Персональные доступы сохранены']);
  });

  it('prevents a second save and selection changes during an in-flight request', async () => {
    const { page, api, reply } = createPage();
    let complete: (value: IUserFeatureAccessSnapshot) => void = (): void => {};
    let calls = 0;
    api.updateUserFeatureAccess = (): Promise<IUserFeatureAccessSnapshot> => {
      calls += 1;

      return new Promise(resolve => {
        complete = resolve;
      });
    };
    page.setUserFeatures(1, []);
    const saving = page.saveChanges();
    page.setUserFeatures(2, []);
    await page.saveChanges();
    expect(calls).toBe(1);
    expect(page.snapshot.value.users[1].features).toEqual(['chat.clients']);
    complete(reply.value);
    await saving;
    expect(page.saving.value).toBe(false);
  });

  it('reloads the server snapshot after a revision conflict without retrying the write', async () => {
    const { page, api, reply, readCount, messages } = createPage();
    api.updateUserFeatureAccess =
      async (): Promise<IUserFeatureAccessSnapshot> => {
        throw new Error(
          'Доступы были изменены другим пользователем. Обновите страницу.'
        );
      };
    page.setUserFeatures(1, []);
    reply.value = { revision: 9, users: reply.value.users };
    await page.saveChanges();
    expect(readCount.value).toBe(1);
    expect(page.snapshot.value.revision).toBe(9);
    expect(page.pendingChanges.value).toEqual([]);
    expect(page.saving.value).toBe(false);
    expect(messages).toEqual([
      'Доступы были изменены другим пользователем. Обновите страницу.'
    ]);
  });

  it('releases the loader and reports a failed read', async () => {
    const { page, api, messages } = createPage();
    api.getUserFeatureAccess =
      async (): Promise<IUserFeatureAccessSnapshot> => {
        throw new Error('Не удалось получить сотрудников');
      };
    await page.loadAccess();
    expect(page.loading.value).toBe(false);
    expect(messages).toEqual(['Не удалось получить сотрудников']);
  });

  it('searches on standard enter events, clears the filter and preserves unsaved changes', () => {
    const { page } = createPage();
    page.setUserFeatures(1, []);
    page.searchInput.value = 'абрамов';
    expect(page.filteredUsers.value).toHaveLength(2);
    page.handleSearch(' АБРАМОВ ');
    expect(page.filteredUsers.value.map(user => user.userId)).toEqual([2]);
    page.handleSearch('001');
    expect(page.filteredUsers.value.map(user => user.userId)).toEqual([1]);
    page.handleSearch('Неизвестный');
    expect(page.filteredUsers.value).toEqual([]);
    page.handleSearch('');
    expect(page.filteredUsers.value).toHaveLength(2);
    expect(page.pendingChanges.value).toEqual([
      { userId: 1, feature: 'chat.ai', allowed: false }
    ]);
  });
});
