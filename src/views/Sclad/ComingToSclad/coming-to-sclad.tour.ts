import type { TourStep } from '@/stores/onboarding';

/**
 * @title Приход на склад от поставщиков и производства
 * @type Страница
 */
export const comingToScladTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ComingToSclad-Main"]' },
    content: {
      title: 'Приход на склад от поставщиков и производства',
      description:
        'Основные элементы страницы «Приход на склад от поставщиков и производства».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ComingToSclad-Filter-ArrivalDate"]'
    },
    content: {
      title: 'Дата прихода',
      description: 'Фильтрует список приходов по выбранному периоду дат.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ComingToSclad-Switch-ReceiptType"]'
    },
    content: {
      title: 'Тип прихода',
      description:
        'Переключает список приходов по типу: Сборка, Металлообработка и Компании.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ComingToScladTable-Filter-Filtr1-1"]'
    },
    content: {
      title: 'Поиск',
      description: 'Поиск по обозначению и наименованию сущности.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ComingToScladTable-Column-Stolbec1-1"]'
    },
    content: {
      title: 'Действия',
      description:
        'При клике по троеточию доступно открытие модального окна «Примечание».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ComingToScladTable-Column-Element-2"]'
    },
    content: {
      title: '№',
      description: 'Порядковый номер в списке.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ComingToScladTable-Column-ComingtoscladTableHeadersNumberwaybill-3"]'
    },
    content: {
      title: '№ Накладной',
      description: '№ Накладной для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ComingToScladTable-Column-ComingtoscladTableHeadersDatearrival-4"]'
    },
    content: {
      title: 'Дата прихода',
      description: 'Дата прихода для текущей записи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ComingToScladTable-Column-ComingtoscladTableHeadersNumberorder-5"]'
    },
    content: {
      title: '№ Заказа',
      description: 'Номер заказа.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ComingToScladTable-Column-ComingtoscladTableHeadersProvider-6"]'
    },
    content: {
      title: 'Поставщик',
      description: 'Поставщик по текущему заказу.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ComingToScladTable-Column-ComingtoscladTableHeadersCause-7"]'
    },
    content: {
      title: 'Основание',
      description: 'Документ, являющийся основанием для создания задачи.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ComingToScladTable-Column-ComingtoscladTableHeadersSum-8"]'
    },
    content: {
      title: 'Сумма, руб',
      description: 'Сумма заказа в рублях.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OrderTooltip-Column-Oboznachenie-1"]'
    },
    content: {
      title: 'Обозначение',
      description: '"Обозначение сущности."'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="OrderTooltip-Column-Naimenovanie-2"]'
    },
    content: {
      title: 'Наименование',
      description: 'Наименование детали'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OrderTooltip-Column-Ei-3"]' },
    content: {
      title: 'ЕИ',
      description: 'Единица измерения сущности.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OrderTooltip-Column-Tip-4"]' },
    content: {
      title: 'Тип',
      description: 'Тип документа (Медиа, КД, ЧЖ и т.д.).'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OrderTooltip-Column-KolVo-5"]' },
    content: {
      title: 'Кол-во',
      description: 'оприходованное количество сущности по конкретному приходу'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OrderTooltip-Column-Primechanie-6"]' },
    content: {
      title: 'Примечание',
      description: 'Дополнительное описание содержимого файла'
    }
  },
  {
    attachTo: { element: '[data-tour-id="OrderTooltip-Column-Summa-7"]' },
    content: {
      title: 'Сумма',
      description: 'не реализовано'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ComingToSclad-Button-ComingtoscladButtonsPrint-1"]'
    },
    content: {
      title: 'Печать',
      description:
        'Откройте «Выбор столбцов», отметьте нужные поля и нажмите «Печатать». На печать попадут только выбранные столбцы этой таблицы; экранные данные и экспорт Excel не изменяются.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ComingToSclad-Button-ExcelExport"]'
    },
    content: {
      title: 'Экспорт в Excel',
      description:
        'Открывает выбор столбцов для выгрузки списка приходов в файл Excel.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ComingToSclad-Button-ComingtoscladButtonsParish-2"]'
    },
    content: {
      title: 'Создать приход',
      description: 'Создание нового прихода на склад.'
    }
  }
];
