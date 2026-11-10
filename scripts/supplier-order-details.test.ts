import { describe, expect, it } from 'bun:test';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { parse } from '@vue/compiler-sfc';
import ts from 'typescript';
import * as vue from 'vue';
import type { ISupplierOrderDetailsHarness } from './interfaces/supplier-order-details';

/** Исполняет настоящий setup карточки с управляемым ответом API. */
const loadDetails = (
  getOneDelivery: (id: number) => Promise<object | null>
): ISupplierOrderDetailsHarness => {
  const filename =
    'src/components/Sclad/OrderSuppliers/ModalProviderOrderSupply.vue';
  const { descriptor } = parse(readFileSync(filename, 'utf8'));
  const compiled = ts.transpileModule(descriptor.scriptSetup!.content, {
    compilerOptions: {
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.CommonJS
    }
  }).outputText;
  const props = vue.reactive({ open: true, deliveryId: 7 });
  const scope = vue.effectScope();
  const state = scope.run(() =>
    runInNewContext(
      `${compiled}\n({delivery, loader, isFetchError, loadDelivery});`,
      {
        exports: {},
        require: (name: string): object => {
          if (name === 'vue') return vue;
          if (name === '@/api/delivery')
            return { default: () => ({ getOneDelivery }) };
          if (name === '@/utils') return { isAbortError: () => false };
          if (name === '@/extensions/use-tour')
            return { useTour: () => ({ startThisTour: (): void => {} }) };
          if (name === '@/components/Sclad/Order/extension/use-order-tooltip')
            return {
              default: () => ({
                getTooltipItemsByDelivery: () => [],
                getTooltipTotalSumByDelivery: () => 0
              })
            };

          return {};
        },
        defineProps: () => props,
        withDefaults: (value: object): object => value,
        defineEmits: () => (): void => {}
      }
    )
  );

  return { props, state, scope };
};

describe('Supplier order details', () => {
  it('loads saved notes and files on the first opening, including async component mounting', async (): Promise<void> => {
    const saved = {
      id: 7,
      description: 'Общее\nпримечание',
      documents: [{ id: 41 }]
    };
    const { state, scope } = loadDetails(async () => saved);
    await new Promise(resolve => setImmediate(resolve));

    expect(state.delivery.value).toEqual(saved);
    expect(state.loader.value).toBe(false);
    expect(state.isFetchError.value).toBe(false);
    scope.stop();
  });

  it('keeps newer order data when an older request completes later', async (): Promise<void> => {
    const pending = new Map<number, (value: object) => void>();
    const { props, state, scope } = loadDetails(
      id => new Promise(resolve => pending.set(id, resolve))
    );
    props.deliveryId = 8;
    await vue.nextTick();
    pending.get(8)!({ id: 8, description: 'Другой заказ', documents: [] });
    await vue.nextTick();
    pending.get(7)!({ id: 7, description: 'Старый заказ', documents: [] });
    await vue.nextTick();

    expect(state.delivery.value?.id).toBe(8);
    props.open = false;
    await vue.nextTick();
    expect(state.delivery.value).toBeNull();
    scope.stop();
  });

  it('allows retry after a load error and handles an order without notes or files', async (): Promise<void> => {
    let fails = true;
    const { state, scope } = loadDetails(async () => {
      if (fails) throw new Error('offline');

      return { id: 7, description: '', documents: [] };
    });
    await new Promise(resolve => setImmediate(resolve));
    expect(state.isFetchError.value).toBe(true);
    fails = false;
    await state.loadDelivery();

    expect(state.isFetchError.value).toBe(false);
    expect(state.delivery.value?.documents).toEqual([]);
    scope.stop();
  });
});
