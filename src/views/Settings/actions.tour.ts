import type { TourStep } from '@/stores/onboarding';

/**
 * @title История изменений
 * @type Страница
 */
export const actionsTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="Actions-Main"]' },
    content: {
      title: 'История изменений',
      description: 'Просмотр журнала изменений в системе.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Actions-Calendar"]' },
    content: {
      title: 'Период',
      description: 'Фильтрует действия по дате выполнения за выбранный период.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Actions-Filter-Sotrudniki-1"]' },
    content: {
      title: 'Сотрудники:',
      description:
        'Фильтрует по одному или нескольким сотрудникам, выполнившим действия.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Actions-Filter-Filtr2-2"]' },
    content: {
      title: 'Тип сущности',
      description:
        'Фильтрует по типу объекта, с которым связано действие. Выберите «Деталь», чтобы увидеть действия с деталями, или «Все», чтобы снять ограничение по типу объекта.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Actions-Search"]' },
    content: {
      title: 'Поиск по объекту',
      description:
        'Поиск по названию, обозначению или номеру объекта за выбранный период. Нажмите Enter или выберите запрос из истории. Крестик снимает поисковый фильтр.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Actions-Button-Sbrosit-1"]' },
    content: {
      title: 'Сбросить',
      description: 'Сброс всех установленных фильтров.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TableAction-Column-Stolbec1-1"]' },
    content: {
      title: 'Меню действий',
      description: 'В меню по троеточию доступна «Цепочка событий».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TableAction-Column-DataIVremya-2"]' },
    content: {
      title: 'Дата и время',
      description: 'Дата и время выполнения действия.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TableAction-Column-Sotrudnik-3"]' },
    content: {
      title: 'Сотрудник',
      description: 'Ответственный за выполнение задания.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableAction-Column-TipSuschnosti-4"]'
    },
    content: {
      title: 'Тип сущности',
      description:
        'Показывает, с каким типом объекта связано действие в этой строке, например «Деталь», «Сборочная единица», «Изделие» или «Документ».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableAction-Column-IdentifikatorSuschnosti-5"]'
    },
    content: {
      title: 'Идентификатор сущности',
      description: 'Уникальный идентификатор сущности.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TableAction-Column-Deistvie-6"]' },
    content: {
      title: 'Действие',
      description: 'Выполненное действие с сущностью.'
    }
  }
];
