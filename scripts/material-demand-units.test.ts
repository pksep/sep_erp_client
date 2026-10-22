import { describe, expect, it } from 'bun:test';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { parse, compileScript } from '@vue/compiler-sfc';
import ts from 'typescript';
import { renderToString } from '@vue/server-renderer';
import { IUnitsMeasurement, ModelEdizm } from '@pksep/zod-shared';
import {
  getMaterialDemandLabels,
  roundMaterialDemandPieces
} from '../src/utils/material-demand';

const vue = await import('vue');
const measurements: ModelEdizm[] = [
  { id: 1, name: 'piece', short_name: 'pcs' },
  { id: 3, name: 'kilogram', short_name: 'kg' },
  { id: 4, name: 'meter', short_name: 'm' },
  { id: 6, name: 'square meter', short_name: 'm2' }
];
const units: IUnitsMeasurement[] = [
  { unitTypeId: 1, convertRate: 1, isBase: false },
  { unitTypeId: 4, convertRate: 1, isBase: true }
];

/** Использует те же ключи коротких названий, что и справочник приложения. */
const translateUnit = (name: string): string => {
  // Неизвестные обозначения сохраняем, не подменяя штуками.
  return { pcs: 'шт', m: 'м', kg: 'кг', m2: 'м²' }[name] || name;
};

/** Исполняет настоящий SFC с реактивным справочником и изолированным переводом. */
const loadValueComponent = (): ReturnType<typeof vue.defineComponent> => {
  const filename = fileURLToPath(
    new URL('../src/components/Sclad/MaterialDemandValue.vue', import.meta.url)
  );
  const source = readFileSync(filename, 'utf8');
  const { descriptor } = parse(source, { filename });
  const script = compileScript(descriptor, {
    id: 'units-test',
    inlineTemplate: true,
    fs: {
      fileExists: (path: string): boolean =>
        existsSync(path) && statSync(path).isFile(),
      readFile: (path: string): string => readFileSync(path, 'utf8')
    }
  });
  const compiled = ts.transpile(script.content, {
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.CommonJS
  });
  const exports: { default?: ReturnType<typeof vue.defineComponent> } = {};
  const catalog = vue.reactive({ allEdizm: measurements });

  /** Предоставляет зависимости компонента без сетевых запросов приложения. */
  const resolve = (name: string): object => {
    // Разрешаем только явные зависимости проверяемого компонента.
    if (name === 'vue') return vue;
    if (name === '@/utils/material-demand') return { getMaterialDemandLabels };
    if (name === '@/stores/edizm') return { useEdizmStore: () => catalog };
    if (name === '@/utils/translate') {
      return {
        $tt: (_key: string, shortName: string): string =>
          translateUnit(shortName)
      };
    }

    throw new Error(`Unexpected import: ${name}`);
  };

  // Компиляция включает настоящий шаблон и setup, а не их копию в тесте.
  new Function('require', 'exports', compiled)(resolve, exports);

  return exports.default!;
};

describe('Материальная потребность: единицы', () => {
  it('показывает пример 36 шт / 36 м и не изменяет исходные данные', () => {
    const snapshot = JSON.stringify(units);
    expect(
      getMaterialDemandLabels(36, units, measurements, translateUnit)
    ).toEqual(['36 шт', '36 м']);
    expect(JSON.stringify(units)).toBe(snapshot);
  });

  it('выводит все настроенные ЕИ, а не только базовую', () => {
    const multiple = [
      ...units,
      { unitTypeId: 3, convertRate: 0.25, isBase: false },
      { unitTypeId: 6, convertRate: 0.1, isBase: false }
    ];
    expect(
      getMaterialDemandLabels(3, multiple, measurements, translateUnit)
    ).toEqual(['3 шт', '3 м', '0.75 кг', '0.3 м²']);
    expect(
      getMaterialDemandLabels(-3, multiple, measurements, translateUnit)
    ).toEqual(['-3 шт', '-3 м', '-0.75 кг', '-0.3 м²']);
  });

  it('округляет только штуки, сохраняя нули и дробные значения других ЕИ', () => {
    expect(
      getMaterialDemandLabels(0, units, measurements, translateUnit)
    ).toEqual(['0 шт', '0 м']);
    expect(
      getMaterialDemandLabels(1.2, units, measurements, translateUnit)
    ).toEqual(['2 шт', '1.2 м']);
  });

  it('показывает 1 шт / 0.8 кг / 0.8 м на сборку и 3 шт / 2.4 кг / 2.4 м на заказ', () => {
    const materialUnits = [
      units[0],
      { unitTypeId: 3, convertRate: 1, isBase: false },
      units[1]
    ];

    expect(
      getMaterialDemandLabels(0.8, materialUnits, measurements, translateUnit)
    ).toEqual(['1 шт', '0.8 кг', '0.8 м']);
    expect(
      getMaterialDemandLabels(
        0.8 * 3,
        materialUnits,
        measurements,
        translateUnit
      )
    ).toEqual(['3 шт', '2.4 кг', '2.4 м']);
    expect(
      getMaterialDemandLabels(
        2.4,
        [{ unitTypeId: 3, convertRate: 0.25, isBase: true }],
        measurements,
        translateUnit
      )
    ).toEqual(['3 шт', '0.6 кг']);
  });

  it('округляет штуки без добавления единицы из-за погрешности вычислений', () => {
    expect(roundMaterialDemandPieces(0)).toBe(0);
    expect(roundMaterialDemandPieces(0.8)).toBe(1);
    expect(roundMaterialDemandPieces(0.8 * 3)).toBe(3);
    expect(roundMaterialDemandPieces(3.0000000000000004)).toBe(3);
  });

  it('умножает округлённую штучную норму на ЗС, сохраняя точные остальные ЕИ', () => {
    const materialUnits = [
      units[0],
      { unitTypeId: 3, convertRate: 1, isBase: false },
      units[1]
    ];

    for (const [count, exact] of [
      [0, 0],
      [3, 2.4],
      [5, 4],
      [10, 8]
    ]) {
      expect(
        getMaterialDemandLabels(
          0.8 * count,
          materialUnits,
          measurements,
          translateUnit,
          roundMaterialDemandPieces(0.8) * count
        )
      ).toEqual([`${count} шт`, `${exact} кг`, `${exact} м`]);
    }
  });

  it('рендерит 5 шт / 4 м при ЗС 5 и норме 0.8 м на одну сборку', async () => {
    const component = loadValueComponent();
    const app = vue.createSSRApp({
      render: () =>
        vue.h(component, {
          value: 4,
          pieces: 5,
          units
        })
    });
    const html = await renderToString(app);

    expect(html.replace(/<[^>]*>/g, '')).toBe('5 шт / 4 м');
  });

  it('для штучного учета выводит только шт и не придумывает коэффициенты', () => {
    expect(getMaterialDemandLabels(7, [], measurements, translateUnit)).toEqual(
      ['7 шт']
    );
    expect(
      getMaterialDemandLabels(7, [units[0]], measurements, translateUnit)
    ).toEqual(['7 шт']);
    const invalid = [
      { unitTypeId: 4, convertRate: 0, isBase: true },
      { unitTypeId: 3, convertRate: NaN, isBase: false },
      { unitTypeId: 6, convertRate: -1, isBase: false }
    ];
    expect(
      getMaterialDemandLabels(7, invalid, measurements, translateUnit)
    ).toEqual(['7 шт']);
  });

  it('не повторяет шт или дубли ЕИ и не подменяет незнакомую ЕИ штуками', () => {
    expect(
      getMaterialDemandLabels(
        2,
        [...units, ...units],
        measurements,
        translateUnit
      )
    ).toEqual(['2 шт', '2 м']);
    expect(
      getMaterialDemandLabels(
        2,
        [{ unitTypeId: 99, convertRate: 5, isBase: true }],
        measurements,
        translateUnit
      )
    ).toEqual(['2 шт', '10 ЕИ 99']);
  });

  it('рендерит настоящий компонент после смены материала и повторного открытия', async () => {
    const component = loadValueComponent();
    const props = vue.reactive({ value: 36, units });

    /** Рендерит настоящий шаблон с текущими входными данными модального окна. */
    const render = async (): Promise<string> => {
      const app = vue.createSSRApp({ render: () => vue.h(component, props) });
      const html = await renderToString(app);

      return html.replace(/<[^>]*>/g, '');
    };

    expect(await render()).toBe('36 шт / 36 м');

    props.value = 0.8;
    expect(await render()).toBe('1 шт / 0.8 м');

    props.value = 0.8 * 3;
    expect(await render()).toBe('3 шт / 2.4 м');

    props.value = -12;
    expect(await render()).toBe('-12 шт / -12 м');

    props.units = [{ unitTypeId: 3, convertRate: 0.5, isBase: true }];
    expect(await render()).toBe('-12 шт / -6 кг');

    props.value = 7;
    props.units = [];
    expect(await render()).toBe('7 шт');
  });
});
