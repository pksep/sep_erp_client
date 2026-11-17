import { describe, expect, it, mock } from 'bun:test';
import { readFileSync } from 'node:fs';
import ts from 'typescript';
import {
  ActionEntityTypes,
  UpCreateProductDtoZod,
  returnOnlyDifferentListData
} from '@pksep/zod-shared';
import { ActionsEnum } from '../src/layouts/enums/enums';

/** Исполняет обработчик сохранения настоящей формы с контролируемыми зависимостями. */
function loadSave(dependencies: Record<string, unknown>): () => Promise<void> {
  const source = readFileSync(
    new URL('../src/layouts/Creator.vue', import.meta.url),
    'utf8'
  )
    .split('<script setup lang="ts">')[1]
    .split('</script>')[0];
  const ast = ts.createSourceFile('creator.ts', source, ts.ScriptTarget.Latest);
  const declarations = ast.statements.filter(
    statement =>
      ts.isVariableStatement(statement) &&
      statement.declarationList.declarations.some(item =>
        ['save', 'getEnititiesWithOrder'].includes(item.name.getText(ast))
      )
  );

  if (declarations.length !== 2)
    throw new Error('Обработчики Creator не найдены');

  // Проверяем реальный обработчик, сохраняя остановку перед сетевыми запросами.
  const compiled = ts.transpile(
    `${declarations.map(item => item.getText(ast)).join('\n')}\nreturn save;`,
    {
      target: ts.ScriptTarget.ES2022
    }
  );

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

  it.each(
    [
      -1,
      NaN,
      Infinity,
      null,
      undefined,
      '',
      ' ',
      '0',
      '-2',
      'abc',
      '2шт',
      'Infinity',
      true,
      false,
      [],
      [2],
      {}
    ].map(quantity => ({ quantity }))
  )('отклоняет некорректное количество $quantity', async ({ quantity }) => {
    const showMessage = mock(() => undefined);
    const save = loadSave({
      props: { is: ActionEntityTypes.detal },
      ActionEntityTypes,
      ActionsEnum,
      showMessage,
      state: {
        entity: { list: { material: [{ name: 'Материал', quantity }] } }
      }
    });

    await save();

    expect(showMessage).toHaveBeenCalledTimes(1);
  });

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
      ActionsEnum,
      state: { entity: { name: 'Деталь', list: { material } } }
    });

    await expect(save()).rejects.toBe(checkpoint);

    expect(checkDesignationUniq).toHaveBeenCalledTimes(1);
    expect(showMessage).not.toHaveBeenCalled();
  });

  it.each(['cbed', 'detal', 'pokDet', 'material'])(
    'сохраняет примечание и числовую норму из старой строки в %s',
    async section => {
      const item = {
        id: 2,
        name: 'Шарик Ø4.763мм',
        quantity: '2',
        measureId: 1,
        designation: '-',
        discontinued: false
      };
      const list = {
        cbed: [],
        detal: [],
        pokDet: [],
        material: [],
        [section]: [item]
      };
      const entity = {
        name: 'Ремокмплект для стационарного ручного насоса ВШ70, ВШ95',
        designation: 'РЕМОНТ',
        articl: '',
        responsible: 1,
        description: 'Проверка редактирования изделия №849',
        characteristic: [],
        parametrs: [],
        list,
        documents: []
      };
      const emits = mock((...args: unknown[]): void => {
        void args;
      });
      const showMessage = mock(() => undefined);
      const checkDesignationUniq = mock(async (): Promise<void> => {});
      const save = loadSave({
        props: { is: ActionEntityTypes.product, action: ActionsEnum.update },
        state: {
          entity,
          initialDesignation: 'РЕМОНТ',
          idWithThisDesignation: 123,
          deletedDocumentIds: []
        },
        route: { params: { id: '849' } },
        ActionEntityTypes,
        ActionsEnum,
        FormData,
        showMessage,
        checkDesignationUniq,
        emits
      });

      await save();

      expect(showMessage).not.toHaveBeenCalled();
      expect(checkDesignationUniq).not.toHaveBeenCalled();
      expect(emits).toHaveBeenCalledTimes(1);
      const formData = emits.mock.calls[0][1] as FormData;
      const field = {
        cbed: 'listCbed',
        detal: 'listDetal',
        pokDet: 'listPokDet',
        material: 'materialList'
      }[section];
      const payload = JSON.parse(String(formData.get(field)));

      // Прежние строки становятся числами только в отправляемой копии.
      expect(payload).toEqual([{ ...item, quantity: 2, order: 0 }]);
      expect(item.quantity).toBe('2');
      expect(formData.get('description')).toBe(entity.description);
      expect(
        UpCreateProductDtoZod.shape[field].safeParse(formData.get(field))
          .success
      ).toBe(true);
      expect(
        returnOnlyDifferentListData(JSON.parse(JSON.stringify([item])), payload)
      ).toEqual([]);
    }
  );

  it.each([ActionsEnum.create, ActionsEnum.copy, ActionsEnum.update])(
    'сохраняет проверку дубликатов при действии %s и новом обозначении',
    async action => {
      const showMessage = mock(() => undefined);
      const checkDesignationUniq = mock(async (): Promise<void> => {});
      const emits = mock(() => undefined);
      const save = loadSave({
        props: { is: ActionEntityTypes.product, action },
        state: {
          initialDesignation: 'РЕМОНТ',
          idWithThisDesignation: 123,
          entity: {
            name: 'Изделие',
            designation: 'НОВОЕ',
            list: { cbed: [], detal: [], pokDet: [], material: [] }
          }
        },
        route: { params: { id: '849' } },
        ActionEntityTypes,
        ActionsEnum,
        showMessage,
        checkDesignationUniq,
        emits
      });

      await save();

      expect(checkDesignationUniq).toHaveBeenCalledTimes(1);
      expect(showMessage).toHaveBeenCalledWith(
        '',
        'Объект с таким обозначением уже существует',
        'w'
      );
      expect(emits).not.toHaveBeenCalled();
    }
  );
});
