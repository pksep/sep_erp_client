import { afterEach, describe, expect, it, vi } from 'vitest';
import { enableAutoUnmount, mount } from '@vue/test-utils';
import ModalProject from '@/views/TaskBoard/ModalProject.vue';
import type { IProjectModalProps } from '@/views/TaskBoard/ModalProject.vue';

vi.mock('@/stores/auth', () => ({
  useAuthStore: () => ({ getAuth: { id: 1, login: 'Администратор' } })
}));
vi.mock('@/stores/task-board-projects', () => ({
  useTaskBoardProjectsStore: () => ({ currentBoardUserId: '7' })
}));
vi.mock('@/stores/permissions', () => ({
  usePermissionsStore: () => ({ canRequirement: (): boolean => true })
}));
vi.mock('@/extensions/use-tour', () => ({
  useTour: () => ({ startThisTour: vi.fn() })
}));
vi.mock('@/UI/ModalRight.vue', () => ({
  default: { template: '<div><slot /><slot name="bottom" /></div>' }
}));

enableAutoUnmount(afterEach);

const savedProject: NonNullable<IProjectModalProps['project']> = {
  id: 12,
  createdById: 7,
  title: 'Проект',
  prefix: 'PRJ',
  description: '',
  membersIds: ['7', '8'],
  createdAt: '2026-11-10T00:00:00Z',
  tags: [
    {
      value: '3',
      label: 'Тег',
      color: 'var(--tag-pink, #FE3A8B)',
      bg: '#E8EEFF',
      description: ''
    }
  ],
  taskAttributeDefinitions: [{ id: 'cost', name: 'Стоимость', type: 'number' }]
};

/** Открывает настоящую форму с независимой сохранённой версией проекта. */
async function openProject(
  project: IProjectModalProps['project'] = null
): Promise<ReturnType<typeof mount<typeof ModalProject>>> {
  // Открытие через prop повторяет сценарий обеих страниц, использующих модалку.
  const wrapper = mount(ModalProject, {
    props: { open: false, project: project ? structuredClone(project) : null },
    global: {
      stubs: { BoardUserFilter: true, ModalTag: true, ModalConfirm: true },
      directives: { 'permission-disabled': {} }
    }
  });
  await wrapper.setProps({ open: true });

  return wrapper;
}

describe('Доступность сохранения проекта', () => {
  it('требует непустое название и позволяет создать проект без необязательных полей', async (): Promise<void> => {
    const wrapper = await openProject();
    const save = wrapper.get<HTMLButtonElement>(
      '[data-testid="ProjectModal-SaveBtn"]'
    );
    const name = wrapper.get('[data-testid="ProjectModal-NameInput"] input');

    expect(save.element.disabled).toBe(true);
    await save.trigger('click');
    expect(wrapper.emitted('unmount-save')).toBeUndefined();
    await name.setValue('   ');
    expect(save.element.disabled).toBe(true);
    await name.setValue('Новый проект');
    expect(save.element.disabled).toBe(false);
    await save.trigger('click');
    expect(wrapper.emitted('unmount-save')?.[0]?.[0]).toMatchObject({
      name: 'Новый проект',
      description: '',
      tags: [],
      showInProduction: false,
      taskAttributeDefinitions: []
    });
  });

  it('блокирует неизменённый проект и снова блокирует после возврата исходных значений', async (): Promise<void> => {
    const wrapper = await openProject(savedProject);
    const save = wrapper.get<HTMLButtonElement>(
      '[data-testid="ProjectModal-SaveBtn"]'
    );
    const name = wrapper.get('[data-testid="ProjectModal-NameInput"] input');
    const description = wrapper.get(
      '[data-testid="ProjectModal-DescriptionTextarea"] textarea'
    );

    expect(save.element.disabled).toBe(true);
    await name.setValue('Изменённый проект');
    expect(save.element.disabled).toBe(false);
    await name.setValue(savedProject.title);
    expect(save.element.disabled).toBe(true);
    await description.setValue('Новое описание');
    expect(save.element.disabled).toBe(false);
    await description.setValue('');
    expect(save.element.disabled).toBe(true);
    await name.setValue('');
    expect(save.element.disabled).toBe(true);
  });

  it('сохраняет настройку производства и восстанавливает её при открытии проекта', async (): Promise<void> => {
    const wrapper = await openProject(savedProject);
    const save = wrapper.get<HTMLButtonElement>(
      '[data-testid="ProjectModal-SaveBtn"]'
    );
    const setting = wrapper.getComponent(
      '[data-testid="ProjectModal-ShowInProduction"]'
    );
    expect(setting.props('modelValue')).toBe('no');
    expect(save.element.disabled).toBe(true);
    setting.vm.$emit('update:modelValue', 'yes');
    await wrapper.vm.$nextTick();
    expect(save.element.disabled).toBe(false);
    await save.trigger('click');
    expect(wrapper.emitted('unmount-save')?.[0]?.[0]).toMatchObject({
      showInProduction: true
    });
    setting.vm.$emit('update:modelValue', 'no');
    await wrapper.vm.$nextTick();
    expect(save.element.disabled).toBe(true);

    const enabled = await openProject({
      ...savedProject,
      showInProduction: true
    });
    expect(
      enabled
        .getComponent('[data-testid="ProjectModal-ShowInProduction"]')
        .props('modelValue')
    ).toBe('yes');
    expect(
      enabled.get<HTMLButtonElement>('[data-testid="ProjectModal-SaveBtn"]')
        .element.disabled
    ).toBe(true);
  });

  it('учитывает состав участников, теги и дополнительные настройки', async (): Promise<void> => {
    const wrapper = await openProject(savedProject);
    const save = wrapper.get<HTMLButtonElement>(
      '[data-testid="ProjectModal-SaveBtn"]'
    );
    const members = wrapper.getComponent({ name: 'BoardUserFilter' });

    await members.setValue(['8', '7']);
    expect(save.element.disabled).toBe(true);
    await members.setValue(['7']);
    expect(save.element.disabled).toBe(false);
    await members.setValue(['7', '8']);
    expect(save.element.disabled).toBe(true);

    const settings = wrapper.getComponent(
      '[data-testid="ProjectModal-AttributesOwnerOnly"]'
    );
    settings.vm.$emit('update:modelValue', 'no');
    await wrapper.vm.$nextTick();
    expect(save.element.disabled).toBe(false);
    settings.vm.$emit('update:modelValue', 'yes');
    await wrapper.vm.$nextTick();
    expect(save.element.disabled).toBe(true);

    const tagModal = wrapper.getComponent({ name: 'ModalTag' });
    tagModal.vm.$emit('unmount-save', savedProject.tags![0]);
    await wrapper.vm.$nextTick();
    expect(save.element.disabled).toBe(true);
    tagModal.vm.$emit('unmount-save', {
      ...savedProject.tags![0],
      label: 'Изменённый тег'
    });
    await wrapper.vm.$nextTick();
    expect(save.element.disabled).toBe(false);
    expect(wrapper.props('project')?.tags?.[0].label).toBe('Тег');
  });

  it('проверяет названия и типы атрибутов, включая добавление и удаление пустой строки', async (): Promise<void> => {
    const wrapper = await openProject(savedProject);
    const save = wrapper.get<HTMLButtonElement>(
      '[data-testid="ProjectModal-SaveBtn"]'
    );
    const name = wrapper.get(
      '[data-testid="ProjectModal-AttributeName-cost"] input'
    );

    await name.setValue(' Стоимость ');
    expect(save.element.disabled).toBe(true);
    await name.setValue('Цена');
    expect(save.element.disabled).toBe(false);
    await name.setValue('   ');
    expect(save.element.disabled).toBe(true);
    await name.setValue('Стоимость');

    const type = wrapper.getComponent(
      '[data-testid="ProjectModal-AttributeType-cost"]'
    );
    type.vm.$emit('update:modelValue', null);
    await wrapper.vm.$nextTick();
    expect(save.element.disabled).toBe(true);
    type.vm.$emit('update:modelValue', 'text');
    await wrapper.vm.$nextTick();
    expect(save.element.disabled).toBe(false);
    type.vm.$emit('update:modelValue', 'number');
    await wrapper.vm.$nextTick();
    expect(save.element.disabled).toBe(true);

    await wrapper
      .get('[data-testid="ProjectModal-AddAttributeBtn"]')
      .trigger('click');
    expect(save.element.disabled).toBe(true);
    const addedName = wrapper.get(
      '[data-testid^="ProjectModal-AttributeName-"]:not([data-testid="ProjectModal-AttributeName-cost"]) input'
    );
    await addedName.setValue('стоимость');
    expect(save.element.disabled).toBe(true);
    await addedName.setValue('Срок');
    expect(save.element.disabled).toBe(false);
    await wrapper
      .get('button[aria-label="Удалить атрибут Срок"]')
      .trigger('click');
    expect(save.element.disabled).toBe(true);
  });

  it('сохраняет блокировку на время запроса и для другого администратора', async (): Promise<void> => {
    const wrapper = await openProject(savedProject);
    await wrapper
      .get('[data-testid="ProjectModal-NameInput"] input')
      .setValue('Новое название');
    const save = wrapper.get<HTMLButtonElement>(
      '[data-testid="ProjectModal-SaveBtn"]'
    );

    expect(save.element.disabled).toBe(false);
    await wrapper.setProps({ isSaving: true });
    expect(save.element.disabled).toBe(true);
    await wrapper.setProps({ isSaving: false });
    expect(save.element.disabled).toBe(false);
    await wrapper.setProps({
      project: { ...structuredClone(savedProject), createdById: 8 }
    });
    expect(save.element.disabled).toBe(true);
    await save.trigger('click');
    expect(wrapper.emitted('unmount-save')).toBeUndefined();
  });
});
