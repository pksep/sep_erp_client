import { describe, expect, it, mock } from 'bun:test';
import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { ActionEntityTypes } from '@pksep/zod-shared';

/** Исполняет обработчик сохранения настоящей формы с контролируемыми зависимостями. */
function loadSave(dependencies: Record<string, unknown>): () => Promise<void> {
  const source = readFileSync(
    new URL('../src/layouts/Creator.vue', import.meta.url),
    'utf8'
  )
    .split('<script setup lang="ts">')[1]
    .split('</script>')[0];
  const ast = ts.createSourceFile('creator.ts', source, ts.ScriptTarget.Latest);
  const declaration = ast.statements.find(
    statement =>
      ts.isVariableStatement(statement) &&
      statement.declarationList.declarations.some(
        item => item.name.getText(ast) === 'save'
      )
  );

  if (!declaration) throw new Error('Creator.save не найден');

  // Проверяем реальный обработчик, сохраняя остановку перед сетевыми запросами.
  const compiled = ts.transpile(`${declaration.getText(ast)}\nreturn save;`, {
    target: ts.ScriptTarget.ES2022
  });

  return new Function(...Object.keys(dependencies), compiled)(
    ...Object.values(dependencies)
  );
}

describe('Creator: сохранение нормы спецификации', () => {
  it.each([
    [ActionEntityTypes.cbed, 'cbed'],
    [ActionEntityTypes.cbed, 'detal'],
    [ActionEntityTypes.cbed, 'pokDet'],
    [ActionEntityTypes.cbed, 'material'],
    [ActionEntityTypes.product, 'cbed'],
    [ActionEntityTypes.product, 'detal'],
    [ActionEntityTypes.product, 'pokDet'],
    [ActionEntityTypes.product, 'material'],
    [ActionEntityTypes.detal, 'material']
  ])(
    'останавливает сохранение %s со старым нулём в %s',
    async (type, section) => {
      const item = {
        id: 433,
        name: 'Медное кольцо DIN7603 12х16',
        quantity: 0
      };
      const state = {
        entity: {
          name: 'Голова насоса',
          list: {
            cbed: [],
            detal: [],
            pokDet: [],
            material: [],
            [section]: [item]
          }
        }
      };
      const showMessage = mock(() => undefined);
      const checkDesignationUniq = mock(async () => undefined);
      const emits = mock(() => undefined);
      const save = loadSave({
        props: { is: type },
        state,
        ActionEntityTypes,
        showMessage,
        checkDesignationUniq,
        emits
      });

      await save();

      expect(showMessage).toHaveBeenCalledWith(
        '',
        expect.stringContaining(item.name),
        'w'
      );
      expect(checkDesignationUniq).not.toHaveBeenCalled();
      expect(emits).not.toHaveBeenCalled();
      expect(item.quantity).toBe(0);
    }
  );

  it.each([-1, NaN, Infinity, null, undefined])(
    'отклоняет некорректное количество %s',
    async quantity => {
      const showMessage = mock(() => undefined);
      const save = loadSave({
        props: { is: ActionEntityTypes.detal },
        ActionEntityTypes,
        showMessage,
        state: {
          entity: { list: { material: [{ name: 'Материал', quantity }] } }
        }
      });

      await save();

      expect(showMessage).toHaveBeenCalledTimes(1);
    }
  );

  it.each([
    { name: 'пустая', material: [] },
    {
      name: 'дробная норма',
      material: [{ name: 'Материал', quantity: 0.001 }]
    },
    { name: 'целая норма', material: [{ name: 'Кольцо', quantity: 2 }] }
  ])('продолжает прежнее сохранение: $name', async ({ material }) => {
    const checkpoint = new Error('Достигнута прежняя проверка обозначения');
    const checkDesignationUniq = mock(async () => {
      throw checkpoint;
    });
    const showMessage = mock(() => undefined);
    const save = loadSave({
      props: { is: ActionEntityTypes.detal },
      ActionEntityTypes,
      showMessage,
      checkDesignationUniq,
      state: { entity: { name: 'Деталь', list: { material } } }
    });

    await expect(save()).rejects.toBe(checkpoint);

    expect(checkDesignationUniq).toHaveBeenCalledTimes(1);
    expect(showMessage).not.toHaveBeenCalled();
  });
});
