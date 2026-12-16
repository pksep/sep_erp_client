import tourActionDescriptions from '@/extensions/tour-action-descriptions.json';
import type { TourStep } from '@/stores/onboarding';

/**
 * @title Движение продукции и компонентов
 * @type Страница
 * Описания: erp_docs/src/guide/glossary.md и guide/formulas/0001-formulas.md.
 * Дополнительные описания: складские туры и штатная история движения.
 */
export const movementObjectTour: TourStep[] = [
  {
    attachTo: {
      element: '[data-tour-id="MovementObject-Main"]'
    },
    content: {
      title: 'Движение продукции и компонентов',
      description:
        'Основные элементы страницы «Движение продукции и компонентов».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="MovementObject-Filter-Filtr1-1"]'
    },
    content: {
      title: 'Фильтр по родителям',
      description:
        'Определяет <a href="https://pksep.github.io/erp_docs/guide/decisions/010-production-task-filters.html#%D1%84%D0%B8%D0%BB%D1%8C%D1%82%D1%80-2-%D1%84%D0%B8%D0%BB%D1%8C%D1%82%D1%80%D0%B0%D1%86%D0%B8%D1%8F-%D0%BF%D0%BE-%D1%80%D0%BE%D0%B4%D0%B8%D1%82%D0%B5%D0%BB%D1%8C%D1%81%D0%BA%D0%B8%D0%BC-%D1%8D%D0%BB%D0%B5%D0%BC%D0%B5%D0%BD%D1%82%D0%B0%D0%BC-dto-byparents" target="_blank" rel="noopener noreferrer">выборку</a> дочерних ПЗ, необходимых для обеспечения комплектующими конкретных родительских изделий, сборок или деталей.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="MovementObject-Filter-DateRange"]'
    },
    content: {
      title: 'Период',
      description:
        'Фильтрует по дате создания записи о движении на складе за выбранный период.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="MovementObject-Column-Element-1"]'
    },
    content: {
      title: '№',
      description: 'Порядковый номер строки в таблице.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="MovementObject-Column-DataIVremyaSozdaniya-2"]'
    },
    content: {
      title: 'Дата и время создания',
      description: 'Дата и время записи о движении на складе.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="MovementObject-Column-Naimenovanie-3"]'
    },
    content: {
      title: 'Наименование',
      description: 'Наименование сущности.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="MovementObject-Column-Otvetstvennyi-4"]'
    },
    content: {
      title: 'Ответственный',
      description: 'Сотрудник, ответственный за текущую запись.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="MovementObject-Column-Tip-5"]'
    },
    content: {
      title: 'Тип',
      description: 'Тип сущности.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="MovementObject-Column-NachalnyiOstatok-6"]'
    },
    content: {
      title: 'Начальный остаток',
      description: 'Кол-во на складе до движения.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="MovementObject-Column-PrihodRashod-7"]'
    },
    content: {
      title: 'Приход / Расход',
      description:
        'Приход — количество увеличилось по сравнению с прошлым. Расход — количество уменьшилось по сравнению с прошлым.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="MovementObject-Column-KonechnyiOstatok-8"]'
    },
    content: {
      title: 'Конечный остаток',
      description: 'Кол-во на складе после движения.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="MovementObject-Column-Osnovanie-9"]'
    },
    content: {
      title: 'Основание',
      description: 'Документ, являющийся основанием для движения на складе.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="MovementObject-Button-Pechat-1"]'
    },
    content: {
      title: 'Печать',
      description: tourActionDescriptions.printWithColumns
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="MovementObject-ExcelExport"]'
    },
    content: {
      title: 'Экспорт в Excel',
      description: tourActionDescriptions.exportWithColumns
    }
  }
];
