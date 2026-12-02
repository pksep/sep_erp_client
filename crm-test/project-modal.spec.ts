import { afterEach, describe, expect, it, vi } from 'vitest';
import { enableAutoUnmount, mount } from '@vue/test-utils';
import type { BaseFilter } from '@pksep/yui';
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
vi.mock('@/api/board', async importOriginal => {
  const original = await importOriginal<typeof import('@/api/board')>();

  return {
    ...original,
    default: () => ({
      ...original.default(),
      fetchProjectBoardsWithColumnTitles: async (): Promise<object> => ({
        ok: true,
        data: [
          { id: 20, title: 'Доска', columns: [{ id: 42, title: 'Открыто' }] },
          {
            id: 21,
            title: 'Вторая доска',
            columns: [{ id: 43, title: 'Ожидание' }]
          }
        ]
      })
    })
  };
});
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
  it('показывает настройки в стандартном сворачиваемом блоке и не сбрасывает значения при сворачивании', async (): Promise<void> => {
    const wrapper = await openProject(savedProject);
    const accordion = wrapper.get<HTMLDetailsElement>(
      '[data-testid="ProjectModal-Settings"]'
    );
    const summary = accordion.get('summary');

    expect(accordion.classes()).toContain('accordion-yui-kit');
    expect(summary.text()).toBe('Дополнительные настройки');
    expect(accordion.element.open).toBe(false);
    await summary.trigger('click');
    expect(accordion.element.open).toBe(true);

    const setting = accordion.getComponent(
      '[data-testid="ProjectModal-ShowInProduction"]'
    );
    setting.vm.$emit('update:modelValue', 'yes');
    await summary.trigger('click');
    expect(accordion.element.open).toBe(false);
    await summary.trigger('click');
    expect(accordion.element.open).toBe(true);
    expect(setting.props('modelValue')).toBe('yes');
  });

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

  it('показывает выбор производственных колонок после включения и сохраняет несколько колонок проекта', async (): Promise<void> => {
    const wrapper = await openProject(savedProject);
    const selector = '[data-testid="ProjectModal-ProductionColumns"]';
    expect(wrapper.find(selector).exists()).toBe(false);
    const accordion = wrapper.get<HTMLDetailsElement>(
      '[data-testid="ProjectModal-Settings"]'
    );
    accordion.element.open = true;
    await accordion.trigger('toggle');
    wrapper
      .getComponent('[data-testid="ProjectModal-ShowInProduction"]')
      .vm.$emit('update:modelValue', 'yes');
    await wrapper.vm.$nextTick();
    const columns = wrapper.getComponent<typeof BaseFilter>(selector);
    expect(columns.props('options')?.map(option => option.key)).toEqual([
      '42',
      '43'
    ]);
    columns.vm.$emit('update:modelValue', ['43', '42']);
    await wrapper.vm.$nextTick();
    await wrapper.get('[data-testid="ProjectModal-SaveBtn"]').trigger('click');
    expect(wrapper.emitted('unmount-save')?.[0]?.[0]).toMatchObject({
      showInProduction: true,
      productionInProgressColumnIds: [42, 43]
    });

    const reopened = await openProject({
      ...savedProject,
      showInProduction: true,
      productionInProgressColumnIds: [43, 42]
    });
    expect(reopened.getComponent(selector).props('modelValue')).toEqual([
      '42',
      '43'
    ]);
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
      '[data-testid="ProjectModal-TaskPermissions-controller-Attributes"]'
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

  it('сохраняет отдельные правила ролей и один список создателей задач', async (): Promise<void> => {
    const wrapper = await openProject(savedProject);
    const save = wrapper.get<HTMLButtonElement>(
      '[data-testid="ProjectModal-SaveBtn"]'
    );
    const base = 'ProjectModal-TaskPermissions';
    const choose = async (
      suffix: string,
      value: string | string[]
    ): Promise<void> => {
      wrapper
        .getComponent<typeof BaseFilter>(`[data-testid="${base}-${suffix}"]`)
        .vm.$emit('update:modelValue', value);
      await wrapper.vm.$nextTick();
    };

    await wrapper
      .get('[data-testid="ProjectModal-Permissions-Summary"]')
      .trigger('click');
    await wrapper
      .get('[data-testid="ProjectModal-Permissions"]')
      .trigger('toggle');
    const permissions = wrapper.get('.project-task-permissions');
    const headings = permissions.findAll(
      ':scope > .short-information__category > h4.short-information__category-title'
    );

    expect(headings.map(heading => heading.text())).toEqual([
      'Исполнитель',
      'Ответственный',
      'Контроллер',
      'Остальные участники проекта',
      'Создание задач'
    ]);
    expect(permissions.find(':scope > fieldset').exists()).toBe(false);

    await choose('assignee-moveToColumnIds', ['42']);
    await choose('assignee-moveFromColumnIds', ['none']);
    for (const role of [
      'assignee',
      'responsible',
      'controller',
      'otherMember'
    ]) {
      expect(
        wrapper
          .getComponent(`[data-testid="${base}-${role}-Attributes"]`)
          .props('modelValue')
      ).toBe('yes');
    }
    await choose('assignee-Attributes', 'no');
    await choose('controller-Attributes', 'no');
    expect(
      wrapper
        .get(`[data-testid="${base}-otherMember-moveToColumnIds-Current"]`)
        .text()
    ).toBe('Все колонки');
    await choose('otherMember-moveToColumnIds', ['43']);
    await choose('otherMember-moveFromColumnIds', ['none']);
    await choose('otherMember-Attributes', 'no');
    const filter = wrapper.get(`[data-testid="${base}-CreationUsers"]`);
    expect(
      filter.get(`[data-testid="${base}-CreationUsers-Current"]`).text()
    ).toBe('Все');
    expect(
      filter.get<HTMLInputElement>(
        `[data-testid="${base}-CreationUsers-Checkbox-0"]`
      ).element.checked
    ).toBe(true);
    expect(
      filter.get<HTMLInputElement>(
        `[data-testid="${base}-CreationUsers-Checkbox-1"]`
      ).element.checked
    ).toBe(true);

    await filter
      .get(`[data-testid="${base}-CreationUsers-Options-1"]`)
      .trigger('click');
    expect(save.element.disabled).toBe(false);
    await save.trigger('click');
    expect(wrapper.emitted('unmount-save')?.[0]?.[0]).toMatchObject({
      taskPermissions: {
        assignee: {
          moveToColumnIds: [42],
          moveFromColumnIds: [],
          canEditAttributes: false
        },
        controller: { canEditAttributes: false },
        otherMember: {
          moveToColumnIds: [43],
          moveFromColumnIds: [],
          canEditAttributes: false
        },
        createUserIds: [7]
      }
    });
  });

  it('редактирует правила выбранной доски отдельно и возвращает общие правила', async (): Promise<void> => {
    const wrapper = await openProject({
      ...savedProject,
      taskPermissions: {
        assignee: { moveToColumnIds: [42] },
        otherMember: { moveToColumnIds: [42, 43], moveFromColumnIds: null }
      }
    });
    const section = wrapper.get('[data-testid="ProjectModal-Permissions"]');
    const save = wrapper.get<HTMLButtonElement>(
      '[data-testid="ProjectModal-SaveBtn"]'
    );
    const boardFilter = section.getComponent<typeof BaseFilter>(
      '[data-testid="ProjectModal-PermissionBoards"]'
    );
    const movement = section.getComponent<typeof BaseFilter>(
      '[data-testid="ProjectModal-TaskPermissions-assignee-moveToColumnIds"]'
    );
    const creation = section.getComponent<typeof BaseFilter>(
      '[data-testid="ProjectModal-TaskPermissions-CreationUsers"]'
    );
    const otherMembersMovement = section.getComponent<typeof BaseFilter>(
      '[data-testid="ProjectModal-TaskPermissions-otherMember-moveToColumnIds"]'
    );
    const resetSelector = '[data-testid="ProjectModal-ResetBoardPermissions"]';

    expect(section.get('summary').text()).toBe('Разрешения для проекта');
    expect(
      wrapper
        .get('[data-testid="ProjectModal-Settings"]')
        .find('.project-task-permissions')
        .exists()
    ).toBe(false);
    expect(boardFilter.props('modelValue')).toBe('all');
    await section.get('summary').trigger('click');
    await section.trigger('toggle');
    expect(movement.props('options').map(option => option.key)).toEqual([
      'none',
      '42',
      '43'
    ]);

    boardFilter.vm.$emit('update:modelValue', '21');
    await wrapper.vm.$nextTick();
    expect(movement.props('options').map(option => option.key)).toEqual([
      'none',
      '43'
    ]);
    expect(movement.props('modelValue')).toEqual(['none']);
    expect(otherMembersMovement.props('modelValue')).toEqual(['43']);
    expect(save.element.disabled).toBe(true);

    movement.vm.$emit('update:modelValue', ['none', '43']);
    await wrapper.vm.$nextTick();
    expect(wrapper.find(resetSelector).exists()).toBe(true);
    await wrapper.get(resetSelector).trigger('click');
    expect(movement.props('modelValue')).toEqual(['none']);
    expect(save.element.disabled).toBe(true);

    movement.vm.$emit('update:modelValue', ['none', '43']);
    await wrapper.vm.$nextTick();
    otherMembersMovement.vm.$emit('update:modelValue', []);
    await wrapper.vm.$nextTick();
    expect(otherMembersMovement.props('modelValue')).toEqual([]);
    creation.vm.$emit('update:modelValue', []);
    await wrapper.vm.$nextTick();
    boardFilter.vm.$emit('update:modelValue', 'all');
    await wrapper.vm.$nextTick();
    expect(movement.props('modelValue')).toEqual(['42']);
    expect(otherMembersMovement.props('modelValue')).toEqual(['42', '43']);
    expect(creation.props('modelValue')).toEqual(['7', '8']);
    await save.trigger('click');
    expect(wrapper.emitted('unmount-save')?.[0]?.[0]).toHaveProperty(
      'taskPermissions',
      {
        assignee: { moveToColumnIds: [42] },
        otherMember: { moveToColumnIds: [42, 43] },
        boards: [
          {
            boardId: 21,
            assignee: { moveToColumnIds: [43] },
            createUserIds: []
          }
        ]
      }
    );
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
