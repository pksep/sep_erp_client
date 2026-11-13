import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import { EnumSubdivision, WorkStartCalcType } from '@pksep/zod-shared';
import ModalOperationTeh from '@/components/OperationTeh/ModalOperationTeh.vue';
import type { IModalOperationTehForm } from '@/components/OperationTeh/interface';
import FilterSubdivision from '@/UI/Filters/FilterSubdivision.vue';
import OperationTehPage from '@/views/Settings/OperationTehPage.vue';
import { OperationTehTypeEntity } from '@/views/Settings/enum';
import type { IOperationTehTableItem } from '@/views/Settings/interface';
import { usePermissionsStore } from '@/stores/permissions';

const api = vi.hoisted(() => ({
  getAllTypeOperations: vi.fn(),
  fetchCheckOperationNameExisting: vi.fn(),
  fetchCreateTypeOperation: vi.fn(),
  fetchUpdateTypeOperation: vi.fn(),
  fetchDeleteTypeOperation: vi.fn(),
  fetchGetAllUsers: vi.fn()
}));

vi.mock('@/api/operation', () => ({ default: () => api }));
vi.mock('@/api/users', () => ({ default: () => api }));
vi.mock('@/utils', async importOriginal => ({
  ...(await importOriginal<typeof import('@/utils')>()),
  showMessage: vi.fn()
}));

enableAutoUnmount(afterEach);

/** Возвращает тип операции с подразделениями и прежними настройками расчёта. */
const operationFixture = (): IOperationTehTableItem => ({
  id: 42,
  name: 'Резка',
  subdivisions: [EnumSubdivision.Sclad, EnumSubdivision.Metaloworking],
  users: [],
  preTime: true,
  helperTime: false,
  mainTime: true,
  cpu: false,
  square: false,
  list: true,
  metaloworking: true,
  assembly: false,
  sclad: false,
  preTimeMinute: 15,
  helperTimeMinute: 0,
  workStartCalcType: WorkStartCalcType.automatic,
  equipmentSort: []
});

beforeEach((): void => {
  vi.clearAllMocks();
  api.fetchCheckOperationNameExisting.mockResolvedValue(0);
  api.fetchGetAllUsers.mockResolvedValue([]);
  api.getAllTypeOperations.mockResolvedValue([operationFixture()]);
  api.fetchCreateTypeOperation.mockResolvedValue(operationFixture());
  api.fetchUpdateTypeOperation.mockResolvedValue(operationFixture());
  usePermissionsStore().$patch({
    _available: true,
    _permissionKeys: [
      'settings.operations:create',
      'settings.operations:update'
    ]
  });
});

/** Открывает форму штатным изменением props, оставляя настоящий BaseFilter. */
const openModal = async (
  typeOperation: IOperationTehTableItem | null = null
): Promise<ReturnType<typeof mount<typeof ModalOperationTeh>>> => {
  // Подменяем оболочку окна и отдельный диалог оборудования, сохраняя поля формы.
  const wrapper = mount(ModalOperationTeh, {
    props: {
      open: false,
      users: [],
      typeOperation,
      typeEntity: typeOperation
        ? OperationTehTypeEntity.edit
        : OperationTehTypeEntity.create
    },
    global: {
      directives: { permissionDisabled: {} },
      stubs: {
        ModalRight: {
          props: ['open'],
          template:
            '<section v-if="open"><slot/><slot name="bottom"/></section>'
        },
        ModalBaseEquipment: true
      }
    }
  });
  await wrapper.setProps({ open: true });

  return wrapper;
};

/** Нажимает штатную кнопку сохранения и дожидается проверки имени. */
const saveModal = async (
  wrapper: Awaited<ReturnType<typeof openModal>>
): Promise<void> => {
  await wrapper
    .get('[data-testid="ModalOperationTeh-BOttom-Confirm"]')
    .trigger('click');
  await flushPromises();
};

describe('Подразделения в форме типа операции', () => {
  it('отображает и сохраняет пустой список без лишних значений и счётчика', async (): Promise<void> => {
    const operation = operationFixture();
    operation.subdivisions = [];
    const wrapper = await openModal(operation);
    const filter = wrapper.getComponent(FilterSubdivision);

    expect(filter.props('modelValue')).toEqual([]);
    expect(filter.text()).toContain('Не выбрано');
    expect(filter.find('.filter__count').exists()).toBe(false);
    expect(filter.find('.filter__cross').exists()).toBe(false);

    await saveModal(wrapper);
    expect(wrapper.emitted('unmount-save')?.[0]).toEqual([
      expect.objectContaining({ subdivisions: [] })
    ]);
  });

  it('выбирает несколько подразделений через BaseFilter и сохраняет их в форме', async (): Promise<void> => {
    const wrapper = await openModal();
    const filter = wrapper.getComponent(FilterSubdivision);
    expect(filter.text()).toContain('Не выбрано');
    await filter.get('.filter__header').trigger('click');
    await filter
      .get('[data-testid="ModalOperationTeh-Subdivisions-Options-0"]')
      .trigger('click');
    await filter
      .get('[data-testid="ModalOperationTeh-Subdivisions-Options-2"]')
      .trigger('click');
    expect(filter.get('.filter__count').text()).toContain('+1');

    await wrapper
      .get('[data-testid="ModalOperationTeh-Content-Block-1-Input"] input')
      .setValue('Резка');
    await saveModal(wrapper);

    expect(wrapper.emitted('unmount-save')?.[0]).toEqual([
      expect.objectContaining({
        subdivisions: [EnumSubdivision.Assemble, EnumSubdivision.Sclad]
      })
    ]);
  });

  it('восстанавливает список и очищает его без изменения исходной операции', async (): Promise<void> => {
    const operation = operationFixture();
    const wrapper = await openModal(operation);
    const filter = wrapper.getComponent(FilterSubdivision);
    expect(filter.props('modelValue')).toEqual(operation.subdivisions);
    await filter.get('.filter__cross').trigger('click');
    expect(filter.text()).toContain('Не выбрано');
    await saveModal(wrapper);

    expect(wrapper.emitted('unmount-save')?.[0]).toEqual([
      expect.objectContaining({
        subdivisions: [],
        preparatory: true,
        main: true,
        metaloworking: true,
        preTimeMinute: 15
      })
    ]);
    expect(operation.subdivisions).toEqual([
      EnumSubdivision.Sclad,
      EnumSubdivision.Metaloworking
    ]);
  });

  it('сбрасывает черновик при отмене и повторном открытии создания', async (): Promise<void> => {
    const wrapper = await openModal(operationFixture());
    await wrapper
      .get('[data-testid="ModalOperationTeh-BOttom-Button-Cancle"]')
      .trigger('click');
    expect(wrapper.emitted('unmount-save')).toBeUndefined();
    expect(wrapper.emitted('unmount-close')).toHaveLength(1);

    await wrapper.setProps({ open: false });
    await wrapper.setProps({
      open: true,
      typeOperation: null,
      typeEntity: OperationTehTypeEntity.create
    });
    expect(wrapper.getComponent(FilterSubdivision).props('modelValue')).toEqual(
      []
    );
  });

  it('сохраняет запрет сохранения без права редактирования', async (): Promise<void> => {
    usePermissionsStore().$patch({ _permissionKeys: [] });
    const wrapper = await openModal(operationFixture());
    const button = wrapper.getComponent(
      '[data-testid="ModalOperationTeh-BOttom-Confirm"]'
    );
    expect(button.props('disabled')).toBe(true);
    button.vm.$emit('click');
    await flushPromises();
    expect(wrapper.emitted('unmount-save')).toBeUndefined();
    expect(api.fetchCheckOperationNameExisting).not.toHaveBeenCalled();
  });
});

describe('Передача подразделений в API типа операции', () => {
  it.each([OperationTehTypeEntity.create, OperationTehTypeEntity.edit])(
    'передаёт список и очистку при %s через существующее сохранение страницы',
    async (mode): Promise<void> => {
      const wrapper = mount(OperationTehPage, {
        global: {
          mocks: { $tt: (value: string): string => value },
          directives: { permission: {}, permissionDisabled: {} },
          stubs: {
            BasePage: { template: '<main><slot/></main>' },
            YTable: {
              template: '<div><slot name="head"/><slot name="body"/></div>'
            },
            YTableRow: { template: '<div><slot/></div>' },
            YTableTd: { template: '<div><slot/></div>' },
            YTableTh: { template: '<div><slot/></div>' },
            ModalOperationTeh: {
              name: 'ModalOperationTeh',
              props: ['open', 'typeOperation'],
              emits: ['unmount-save'],
              template: '<div/>'
            },
            ModalConfirm: true
          }
        }
      });
      await flushPromises();

      if (mode === OperationTehTypeEntity.edit) {
        await wrapper
          .get('[data-testid="OperationTeh-Content-Table-Row-0"]')
          .trigger('click');
      }

      await wrapper
        .get(
          `[data-testid="OperationTeh-Content-Buttons-Button-${mode === OperationTehTypeEntity.create ? 1 : 2}"]`
        )
        .trigger('click');
      const modal = wrapper.getComponent({ name: 'ModalOperationTeh' });
      const form: IModalOperationTehForm = {
        name: 'Резка',
        subdivisions:
          mode === OperationTehTypeEntity.create
            ? [EnumSubdivision.Assemble, EnumSubdivision.Sclad]
            : [],
        auxiliary: false,
        CNC: false,
        main: true,
        preparatory: true,
        cut: null,
        usersId: ['17'],
        metaloworking: true,
        assembly: false,
        sclad: false,
        preTimeMinute: 15,
        helperTimeMinute: 0,
        equipmentIds: [],
        equipmentSort: [],
        workStartCalcType: WorkStartCalcType.automatic
      };
      modal.vm.$emit('unmount-save', form);
      await flushPromises();

      const save =
        mode === OperationTehTypeEntity.create
          ? api.fetchCreateTypeOperation
          : api.fetchUpdateTypeOperation;
      expect(save).toHaveBeenCalledWith(
        expect.objectContaining({
          subdivisions: form.subdivisions,
          users: [17],
          mainTime: true,
          preTime: true
        })
      );
      expect(modal.props('open')).toBe(false);
    }
  );
});
