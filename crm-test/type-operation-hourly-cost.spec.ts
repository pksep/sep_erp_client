import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import { afterEach, expect, it, vi } from 'vitest';
import type {
  ICreateTypeOperationRequest,
  IUpdateTypeOperationRequest
} from '@/api/interface/operation.interface';
import OperationTehPage from '@/views/Settings/OperationTehPage.vue';

const api = vi.hoisted(() => {
  const rows: { id: number; name: string; users: []; hourlyCost?: number }[] = [
    { id: 1, name: 'Токарная', users: [] }
  ];

  return {
    getAllTypeOperations: vi.fn().mockImplementation(async () => [...rows]),
    fetchCheckOperationNameExisting: vi.fn().mockResolvedValue(0),
    fetchUpdateTypeOperation: vi
      .fn()
      .mockImplementation(async (dto: IUpdateTypeOperationRequest) => {
        rows[0] = { ...rows[0], hourlyCost: dto.hourlyCost };
        return rows[0];
      }),
    fetchCreateTypeOperation: vi
      .fn()
      .mockImplementation(async (dto: ICreateTypeOperationRequest) => {
        const row = {
          id: 2,
          name: dto.name,
          hourlyCost: dto.hourlyCost,
          users: [] as []
        };
        rows.push(row);
        return row;
      })
  };
});

vi.mock('@/api/operation', () => ({ default: () => api }));
vi.mock('@/api/users', () => ({
  default: () => ({ fetchGetAllUsers: vi.fn().mockResolvedValue([]) })
}));
vi.mock('@/stores/permissions', () => ({
  usePermissionsStore: () => ({ canRequirement: () => true })
}));

enableAutoUnmount(afterEach);

it('сохраняет себестоимость часа в редакторе и показывает её в столбце наименования', async (): Promise<void> => {
  const wrapper = mount(OperationTehPage, {
    global: {
      mocks: { $t: (key: string) => key, $tt: (key: string) => key },
      directives: { 'permission-disabled': () => {} },
      stubs: {
        BasePage: { template: '<main><slot /></main>' },
        ModalRight: {
          props: ['open'],
          template:
            '<section v-if="open"><slot /><slot name="bottom" /></section>'
        },
        ModalConfirm: true,
        FilterSubdivision: true,
        YBaseFilter: true
      }
    }
  });
  await flushPromises();

  const row = wrapper.get('[data-testid="OperationTeh-Content-Table-Row-0"]');
  expect(
    row
      .get(
        '[data-testid="OperationTeh-Content-Table-Row-0-td-2"] .operation-teh-page__hourly-cost'
      )
      .text()
  ).toBe('0 ₽/ч');
  await row.trigger('click');
  const edit = wrapper.get(
    '[data-testid="OperationTeh-Content-Buttons-Button-2"]'
  );
  await edit.trigger('click');
  const costSelector = '[data-testid="ModalOperationTeh-HourlyCost-Input"]';
  await vi.waitFor(
    () => expect(wrapper.find(costSelector).exists()).toBe(true),
    { timeout: 6000 }
  );
  const cost = wrapper.get<HTMLInputElement>(costSelector);
  const costBlock = wrapper.get(
    '[data-testid="ModalOperationTeh-HourlyCostBlock"]'
  );
  expect(
    costBlock.element.previousElementSibling?.getAttribute('data-testid')
  ).toBe('ModalOperationTeh-Content-Block-2');
  expect(
    costBlock.get('[data-testid="ModalOperationTeh-HourlyCost"]').classes()
  ).toEqual(
    expect.arrayContaining(['secondary', 'modal-operation-teh__input'])
  );
  const save = '[data-testid="ModalOperationTeh-BOttom-Confirm"]';
  expect(cost.element.value).toBe('0');
  await cost.setValue('152.357');
  await wrapper.get(save).trigger('click');
  await flushPromises();
  expect(api.fetchUpdateTypeOperation).not.toHaveBeenCalled();

  await cost.setValue('152,35');
  await wrapper.get(save).trigger('click');
  await flushPromises();
  expect(api.fetchUpdateTypeOperation).toHaveBeenLastCalledWith(
    expect.objectContaining({ id: 1, hourlyCost: 152.35 })
  );
  expect(row.get('.operation-teh-page__hourly-cost').text()).toBe('152,35 ₽/ч');

  await edit.trigger('click');
  expect(wrapper.get<HTMLInputElement>(costSelector).element.value).toBe(
    '152.35'
  );
  await wrapper
    .get('[data-testid="ModalOperationTeh-BOttom-Button-Cancle"]')
    .trigger('click');

  await wrapper
    .get('[data-testid="OperationTeh-Content-Buttons-Button-1"]')
    .trigger('click');
  expect(wrapper.get<HTMLInputElement>(costSelector).element.value).toBe('0');
  await wrapper
    .get('[data-testid="ModalOperationTeh-Content-Block-1-Input-Input"]')
    .setValue('Сверление');
  await wrapper.get(save).trigger('click');
  await flushPromises();
  expect(api.fetchCreateTypeOperation).toHaveBeenLastCalledWith(
    expect.objectContaining({ name: 'Сверление', hourlyCost: 0 })
  );
  expect(
    wrapper
      .get('[data-testid="OperationTeh-Content-Table-Row-1-HourlyCost"]')
      .text()
  ).toBe('0 ₽/ч');
});
