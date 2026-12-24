import { UnitsEnum } from '@pksep/zod-shared';
import { describe, expect, it } from 'vitest';
import { matchSupplierInvoice } from '@/components/Sclad/ComingToSclad/extensions/match-supplier-invoice';
import type { IProviderItem } from '@/components/Sclad/ComingToSclad/interfaces/interfaces';
import { RecourcesEntityEnum } from '@/utils/enums';

/** Создаёт строку заказа с возможностью переопределить материал и остаток. */
function orderLine(
  id: number,
  overrides: Partial<IProviderItem> = {}
): IProviderItem {
  return {
    id,
    entityId: id,
    deliveryPositionId: id,
    name: 'Лист стальной',
    aliases: ['Лист 1,5х1250х2500'],
    unitType: UnitsEnum.pc,
    unitTypeId: 1,
    availableQuantity: 3,
    countParish: 3,
    sum: 0,
    note: '',
    type: RecourcesEntityEnum.material,
    ...overrides
  };
}

const position = {
  name: 'Лист 1.5×1250×2500',
  quantity: 2,
  unit: 'шт',
  amountWithoutVat: 100.01
};

describe('matchSupplierInvoice', () => {
  it('добавляет все совпадающие материалы заказа по наименованию или алиасу', () => {
    const result = matchSupplierInvoice(
      [position],
      [
        orderLine(1),
        orderLine(2, { name: position.name, aliases: [] }),
        orderLine(3, { aliases: ['Лист 2×1250×2500'] })
      ],
      []
    );

    expect(
      result.additions.map(({ id, countParish, sum }) => ({
        id,
        countParish,
        sum
      }))
    ).toEqual([
      { id: 1, countParish: 2, sum: 100.01 },
      { id: 2, countParish: 2, sum: 100.01 }
    ]);
    expect(result.issues).toHaveLength(1);
  });

  it('распределяет количество одного материала по строкам заказа с сохранением копеек', () => {
    const result = matchSupplierInvoice(
      [position],
      [orderLine(1, { availableQuantity: 1 }), orderLine(2, { entityId: 1 })],
      []
    );

    expect(
      result.additions.map(({ countParish, sum }) => [countParish, sum])
    ).toEqual([
      [1, 50.01],
      [1, 50]
    ]);
  });

  it('заполняет ранее выбранный материал без дубликата и сохраняет примечание', () => {
    const selected = orderLine(1, {
      countParish: 1,
      sum: 45,
      note: 'Ручное примечание'
    });
    const result = matchSupplierInvoice([position], [orderLine(1)], [selected]);

    expect(result.additions).toEqual([]);
    expect(result.updates).toMatchObject([
      { id: 1, countParish: 2, sum: 100.01, note: 'Ручное примечание' }
    ]);
  });

  it('сопоставляет строки фото при пропуске первого слова и другом порядке в названии', () => {
    const result = matchSupplierInvoice(
      [
        {
          name: 'холоднокатаный 1,5х1250х2500',
          quantity: 0.039,
          unit: 'т',
          amountWithoutVat: 2704.43
        },
        {
          name: 'Заглушка д. 20MM пластиковая',
          quantity: 10,
          unit: 'шт',
          amountWithoutVat: 40.98
        }
      ],
      [
        orderLine(1, {
          name: 'Лист холоднокатаный 1,5х1250х2500',
          aliases: [],
          unitType: UnitsEnum.kg,
          availableQuantity: 50
        }),
        orderLine(2, {
          name: 'Заглушка пластиковая д. 20 мм',
          aliases: [],
          availableQuantity: 20
        }),
        orderLine(3, {
          name: 'Заглушка пластиковая д. 25 мм',
          aliases: [],
          availableQuantity: 20
        })
      ],
      []
    );

    expect(result.additions).toMatchObject([
      { id: 1, countParish: 39, sum: 2704.43 },
      { id: 2, countParish: 10, sum: 40.98 }
    ]);
    expect(result.pending).toEqual([]);
  });

  it('сопоставляет искажённое OCR слово при точном артикуле и единственном материале', () => {
    const result = matchSupplierInvoice(
      [{ ...position, name: 'ольцо 009-013- 25' }],
      [
        orderLine(1, { name: 'Кольцо 009-013-25' }),
        orderLine(2, { name: 'Кольцо 009-013-26' })
      ],
      []
    );

    expect(result.additions.map(item => item.id)).toEqual([1]);
    expect(result.pending).toEqual([]);
  });

  it('привязывает материал черновика по его идентификатору и сохраняет примечание', () => {
    const draft = { ...position, materialId: 2, note: 'Из черновика' };
    const result = matchSupplierInvoice(
      [draft],
      [orderLine(1), orderLine(2)],
      []
    );

    expect(result.additions).toMatchObject([
      { entityId: 2, countParish: 2, sum: 100.01, note: 'Из черновика' }
    ]);
    expect(
      matchSupplierInvoice([draft], [orderLine(1)], []).pending
    ).toHaveLength(1);
  });

  it('передаёт неоднозначную строку для выбора материала и сохраняет данные при назначении', () => {
    const items = [
      orderLine(1, { name: 'Опорное кольцо 009-013-25', aliases: [] }),
      orderLine(2, { name: 'Опорное больцо 009-013-25', aliases: [] })
    ];
    const recognized = { ...position, name: 'Опорное тольцо 009-013-25' };
    const result = matchSupplierInvoice([recognized], items, []);

    expect(result.additions).toEqual([]);
    expect(result.pending[0]?.position).toEqual(recognized);
    expect(
      matchSupplierInvoice([recognized], items, [], 2).additions
    ).toMatchObject([{ id: 2, countParish: 2, sum: 100.01 }]);
  });
});
