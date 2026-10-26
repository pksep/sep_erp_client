import { describe, expect, it } from 'bun:test';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { runInNewContext } from 'node:vm';
import { compileScript, compileTemplate, parse } from '@vue/compiler-sfc';
import ts from 'typescript';
import { ref } from 'vue';
import { JSDOM } from 'jsdom';
import { spawnSync } from 'node:child_process';
import {
  normalizeTaskEntity,
  taskEntityLabel
} from '../src/views/TaskBoard/utils/task-entity';

const source = readFileSync('src/views/TaskBoard/ModalTask.vue', 'utf8');
const { descriptor } = parse(source);

describe('task production entity', () => {
  it('loads all three existing information windows on the first lazy opening', (): void => {
    const result = spawnSync(
      process.execPath,
      ['run', 'scripts/verify-task-entity-info.ts'],
      {
        cwd: process.cwd(),
        encoding: 'utf8',
        timeout: 30000
      }
    );
    if (result.status !== 0) console.error(result.stdout, result.stderr);
    expect(result.status).toBe(0);
    expect(result.stdout).toContain(
      'Entity information: product, cbed, detal passed'
    );
  }, 40000);

  it('selects product, assembly and part sharing an ID without treating them as the same selection', async (): Promise<void> => {
    const picker = parse(
      readFileSync('src/components/BaseProduct/ModalBaseProductNew.vue', 'utf8')
    ).descriptor.scriptSetup!.content;
    const fragment = picker.slice(
      picker.indexOf('const setDetals ='),
      picker.indexOf('const resetStatus =')
    );
    const state = {
      selected: null as ReturnType<typeof normalizeTaskEntity>,
      status: { product: null, cbed: null, detal: null },
      oneProductListCbed: [],
      oneProductListDetal: []
    };
    const item = {
      id: 12,
      name: 'Same numeric ID',
      designation: '',
      listDetal: [],
      listCbed: []
    };
    const store = {
      getOneDetal: async (): Promise<typeof item> => item,
      getOneCbEdById: async (): Promise<typeof item> => item,
      getAllProductById: async (): Promise<typeof item> => item,
      addOneSelectDetal: (): void => {},
      setOneProduct: (): void => {},
      clearFilterDetalByProduct: (): void => {},
      clearFilterCbedByProduct: (): void => {}
    };
    const runtime = runInNewContext(
      ts.transpileModule(`${fragment}\n({ setProduct, setCbed, setDetals });`, {
        compilerOptions: { target: ts.ScriptTarget.ES2022 }
      }).outputText,
      {
        state,
        productStore: store,
        cbedStore: store,
        detalStore: store,
        EntityTypes: { product: 'product', cbed: 'cbed', detal: 'detal' },
        ModuleInclude: { material: 'material', document: 'document' },
        isClientError: (): boolean => false
      }
    );
    await runtime.setProduct(item);
    expect(state.selected?.type).toBe('product');
    await runtime.setCbed(item);
    expect(state.selected?.type).toBe('cbed');
    await runtime.setDetals(item);
    expect(state.selected?.type).toBe('detal');
  });

  it.each(['product', 'cbed', 'detal'])(
    'keeps the exact type/id pair and a compact label for %s without copying production data',
    (type): void => {
      const entity = normalizeTaskEntity({
        type,
        id: 12,
        name: ' Product ',
        designation: ' QA-12 ',
        listDetal: [1, 2]
      });
      expect(entity).toEqual({
        type,
        id: 12,
        name: 'Product',
        designation: 'QA-12'
      });
      expect(taskEntityLabel(entity)).toContain('QA-12 Product');
      expect(entity).not.toHaveProperty('listDetal');
    }
  );

  it.each([
    { value: null },
    { value: [] },
    { value: { type: 'material', id: 1, name: 'Invalid' } },
    { value: { type: 'product', id: 0, name: 'Invalid' } },
    { value: { type: 'cbed', id: '12', name: 'Invalid' } },
    { value: { type: 'detal', id: 12, name: '' } }
  ])(
    'does not persist unsupported or malformed selection: %p',
    ({ value }): void => {
      expect(normalizeTaskEntity(value)).toBeNull();
    }
  );

  it('opens the existing production picker directly, takes only one entity and blocks readonly/archive/closed task changes', (): void => {
    const script = descriptor.scriptSetup!.content;
    const start = script.indexOf('const entityPickerOpen =');
    const end = script.indexOf('const titleInputRef =', start);
    const state = { form: { linkedEntity: null } };
    const props = { open: true };
    const fieldPermissions = ref({ canEditAttributes: true });
    const isArchived = ref(false);
    const dom = new JSDOM('<svg class="close-icon"><path /></svg>');
    const runtime = runInNewContext(
      ts.transpileModule(
        `${script.slice(start, end)}\n({ openEntityPicker, selectEntity, handleEntityClick, entityPickerOpen, entityInfo, entityInfoOpen });`,
        { compilerOptions: { target: ts.ScriptTarget.ES2022 } }
      ).outputText,
      {
        ref,
        state,
        props,
        fieldPermissions,
        isArchived,
        normalizeTaskEntity,
        Element: dom.window.Element
      }
    );
    runtime.handleEntityClick();
    expect(runtime.entityPickerOpen.value).toBe(true);
    const entity = { type: 'cbed', id: 12, name: 'Assembly', designation: '' };
    runtime.selectEntity([entity]);
    expect(state.form.linkedEntity).toEqual(entity);
    expect(runtime.entityPickerOpen.value).toBe(false);
    runtime.handleEntityClick();
    expect(runtime.entityInfo.value).toEqual(entity);
    expect(runtime.entityInfoOpen.value).toBe(false);
    runtime.openEntityPicker();
    runtime.handleEntityClick({
      target: dom.window.document.querySelector('path')
    });
    expect(runtime.entityPickerOpen.value).toBe(true);
    expect(runtime.entityInfo.value).toBeNull();
    expect(state.form.linkedEntity).toEqual(entity);
    // Отмена окна выбора не снимает сохранённую связь.
    runtime.entityPickerOpen.value = false;
    for (const guard of ['readonly', 'archive', 'closed']) {
      fieldPermissions.value.canEditAttributes = guard !== 'readonly';
      isArchived.value = guard === 'archive';
      props.open = guard !== 'closed';
      runtime.selectEntity([{ ...entity, id: 14 }]);
      runtime.openEntityPicker();
      expect(state.form.linkedEntity).toEqual(entity);
      expect(runtime.entityPickerOpen.value).toBe(false);
    }
    fieldPermissions.value.canEditAttributes = false;
    isArchived.value = false;
    props.open = true;
    runtime.handleEntityClick();
    expect(runtime.entityInfo.value).toEqual(entity);
    expect(state.form.linkedEntity).toEqual(entity);
    expect(runtime.entityPickerOpen.value).toBe(false);
    fieldPermissions.value.canEditAttributes = true;
    runtime.openEntityPicker();
    runtime.selectEntity([{ ...entity, type: 'product', id: 17 }]);
    expect(state.form.linkedEntity).toEqual({
      ...entity,
      type: 'product',
      id: 17
    });
    expect(runtime.entityPickerOpen.value).toBe(false);
    dom.window.close();
  });

  it('matches project height and radius, uses the standard grey/blue badge and keeps dates on one line', (): void => {
    expect(
      compileScript(descriptor, {
        id: 'task-entity',
        fs: {
          fileExists: existsSync,
          readFile: (file: string): string => readFileSync(file, 'utf8')
        }
      }).content
    ).toContain('ModalBaseProductNew');
    expect(
      compileTemplate({
        source: descriptor.template!.content,
        filename: path.resolve('src/views/TaskBoard/ModalTask.vue'),
        id: 'task-entity'
      }).errors
    ).toEqual([]);
    const template = descriptor.template!.content;
    expect(template.indexOf('ModalTask-Entity')).toBeGreaterThan(
      template.indexOf('<TaskLocationPicker')
    );
    expect(template.indexOf('ModalTask-Entity')).toBeLessThan(
      template.indexOf('>Дата начала работ<')
    );
    expect(template).toContain("state.form.linkedEntity ? 'blue' : 'default'");
    expect(template).toContain(':select-is-many="false"');
    expect(template).toContain('@remove="openEntityPicker"');
    expect(template).toContain('@click="handleEntityClick"');
    expect(template.indexOf('ModalTask-Entity')).toBeLessThan(
      template.indexOf('task-modal__creator-fields')
    );
    expect(template).not.toContain('task-modal__entity-clear');
    expect(template).not.toContain('EntityClear');
    const css = descriptor.styles.map(style => style.content).join('\n');
    expect(css.match(/\.task-modal__entity \{([^}]+)\}/)?.[1]).toContain(
      'height: 34px'
    );
    expect(css.match(/\.task-modal__entity \{([^}]+)\}/)?.[1]).toContain(
      'border-radius: 10px'
    );
    const date = css.match(
      /\.task-modal__due-date :deep\(\.date-picker-yui-kit__header-btn\) \{([^}]+)\}/
    )?.[1];
    expect(date).toContain('height: 34px');
    expect(date).toContain('border-radius: 10px');
    expect(date).toContain('white-space: nowrap');
  });
});
