import { describe, expect, it, mock } from 'bun:test';
import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { reactive } from 'vue';
import { isNumber } from 'lodash';
import * as shared from '@pksep/zod-shared';
import { DeficitComplectationEnum } from '../src/components/Sclad/Complect/ModalsDeficit/enum';
import { formatDeficitComplectationNumber } from '../src/components/Sclad/Complect/ModalsDeficit/extensions/format-deficit-complectation-number';

/** Исполняет настоящий composable без сетевых запросов и хранилищ баз. */
function loadComposable(file: string, name: string, dependencies: Record<string, unknown>) {
  const source = readFileSync(new URL(`../src/${file}`, import.meta.url), 'utf8');
  const ast = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true);
  const body = ast.statements.filter(node => !ts.isImportDeclaration(node) && !ts.isExportAssignment(node)).map(node => node.getText(ast)).join('\n');
  const compiled = ts.transpile(`${body}\nreturn ${name};`, { target: ts.ScriptTarget.ES2022 });
  const entries = Object.entries(dependencies).filter(([key]) => key !== 'default');
  return new Function(...entries.map(([key]) => key), compiled)(...entries.map(([, value]) => value));
}

describe('deficit complectation without catalog permissions', () => {
  it.each([shared.IzdType.product, shared.IzdType.cbed])('loads %s with only its deficit permission and preserves stock calculations', async type => {
    const component = { id: 2, name: 'Component', quantity: 10, in_kit: 2, deficit: -7, deficit_by_sclad: -20, production_ordered: 5, isOrderedByStockOrder: true, attention: false, description: '' };
    const fetchDeficitComplectation = mock(async () => ({
      cbeds: [{ ...component, assemble: [{ id: 11, precentCreated: '42' }] }],
      detals: [{ ...component, id: 3, metaloworking: [{ id: 21, precentCreated: 60 }] }],
      materials: [{ ...component, id: 4, production_ordered: undefined, delivery_ordered: 4, units_measurement: [{ unitTypeId: 2, convertRate: 2, isBase: true }] }],
      pokDets: []
    }));
    const useComposable = loadComposable('components/Sclad/Complect/ModalsDeficit/extensions/use-deficit-complectation.ts', 'useDeficitComplectation', {
      ...shared, reactive, isNumber, DeficitComplectationEnum, formatDeficitComplectationNumber,
      useAssemble: () => ({ fetchDeficitComplectation }), useAssembleStore: () => ({})
    });
    const { state, setComplectations } = useComposable();
    const assembly = {
      id: 1, type_izd: type, kolvo_shipments: 10, kolvo_create: 2, collected: 3,
      cbed: { listCbed: [{ id: 2, quantity: 3 }], listDetal: [{ id: 3, quantity: 2 }], materialList: [{ id: 4, quantity: 6, measureId: 2 }], listPokDet: [] }
    };
    await setComplectations(assembly);
    expect(fetchDeficitComplectation).toHaveBeenCalledWith(1, type);
    expect(state.leftToDo).toBe(5);
    expect(state.complectations.map(group => group.label)).toEqual([DeficitComplectationEnum.cbed, DeficitComplectationEnum.detal, DeficitComplectationEnum.material]);
    expect(state.complectations[0].items[0]).toMatchObject({ freeCount: 8, deficitByComplectation: -7, demand: 15, totalDeficit: -7, reandess: 42, assembleId: 11, orderedOnProduction: 5, status: 'Заказано' });
    expect(state.complectations[1].items[0]).toMatchObject({ deficitByComplectation: -2, reandess: 60, metalloworkingId: 21 });
    expect(state.complectations[2].items[0]).toMatchObject({ deficitByComplectation: -7, freeCount: 8, countPerUnit: 6 });
  });

  it('does not request forbidden order sections when deficit itself is allowed', async () => {
    const forbiddenRequest = mock(() => { throw new Error('Forbidden request'); });
    const useComposable = loadComposable('components/Assembly/extenstions/use-assembly-orders.ts', 'useAssemblyOrders', {
      ...shared, reactive, onUnmounted: () => {},
      usePermissionsStore: () => ({ canRequirement: () => false }),
      SHIPMENT_ORDERS_VIEW_POLICY: {}, WAREHOUSE_STOCK_ORDERS_VIEW_POLICY: {},
      useCbedStore: () => ({ fetchIncludesCbed: forbiddenRequest }),
      useProductStore: () => ({ fetchIncludesProduct: forbiddenRequest }),
      useStockOrderStore: () => ({ fetchStockOrderByObject: forbiddenRequest }),
      shipmentForIzd: () => ({}), getLocalDate: () => ''
    });
    const { state, setOrders } = useComposable();
    await setOrders({ id: 1, type_izd: shared.IzdType.product, cbed: { id: 7 } });
    expect(forbiddenRequest).not.toHaveBeenCalled();
    expect(state.shipmentOrders).toEqual([]);
    expect(state.storageOrders).toEqual([]);
  });
});
