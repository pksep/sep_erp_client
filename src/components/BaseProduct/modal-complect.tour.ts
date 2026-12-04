import type { TourStep } from '@/stores/onboarding';

const modalSelector = '[data-tour-id="ModalComplect-Main"]';

/**
 * @title Полная спецификация
 * @type Modal
 */
export const modalComplectTour: TourStep[] = [
  {
    attachTo: { element: modalSelector },
    content: {
      title: 'Полная спецификация',
      description:
        'Состав сущности со всеми вложенными сборками, деталями и материалами.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalComplect-Image"]`
    },
    content: {
      title: 'Изображение',
      description: 'Изображение сущности, для которой открыта спецификация.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalComplect-Name"]`
    },
    content: {
      title: 'Наименование',
      description:
        'Наименование сущности. Нажмите значок рядом с названием, чтобы скопировать его.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalComplect-Designation"]`
    },
    content: {
      title: 'Обозначение',
      description:
        'Обозначение сущности. Нажмите значок рядом с обозначением, чтобы скопировать его.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalComplect-Print"]`
    },
    content: {
      title: 'Печать',
      description:
        'Открывает выбор столбцов для печати. Отметьте нужные столбцы и нажмите «Печать».'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalComplect-ExcelExport"]`
    },
    content: {
      title: 'Экспорт в Excel',
      description:
        'Открывает выбор столбцов для файла Excel. Отметьте нужные столбцы и нажмите «Экспортировать».'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalComplect-Cbeds"]`
    },
    content: {
      title: 'Сборочные единицы',
      description:
        'Вложенные сборочные единицы и их потребность в спецификации. Нажмите на строку, чтобы открыть карточку сборочной единицы.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalComplect-CbedsNumber"]`
    },
    content: {
      title: '№',
      description: 'Порядковый номер сборочной единицы в списке.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalComplect-CbedsParentType"]`
    },
    content: {
      title: 'Тип родителя',
      description:
        'Тип родительской сущности, в состав которой входит эта сборочная единица.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalComplect-CbedsParentImage"]`
    },
    content: {
      title: 'Превью родителя',
      description:
        'Превью родительской сущности, в состав которой входит эта сборочная единица.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalComplect-CbedsParentDesignation"]`
    },
    content: {
      title: 'Обозначение родителя',
      description:
        'Обозначение родительской сущности, в состав которой входит эта сборочная единица.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalComplect-CbedsParentQuantity"]`
    },
    content: {
      title: 'Кол-во по родителю',
      description:
        'Сколько единиц этой сборки нужно для указанного родителя в полной спецификации.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalComplect-CbedsImage"]`
    },
    content: {
      title: 'Фото',
      description: 'Превью сборочной единицы.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalComplect-CbedsDesignation"]`
    },
    content: {
      title: 'Обозначение',
      description: 'Обозначение сборочной единицы.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalComplect-CbedsName"]`
    },
    content: {
      title: 'Наименование СБ',
      description: 'Наименование сборочной единицы.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalComplect-CbedsNeeds"]`
    },
    content: {
      title: 'Потребность',
      description:
        'Общее количество этой сборочной единицы по всем её родителям в спецификации.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalComplect-Detals"]`
    },
    content: {
      title: 'Детали',
      description:
        'Детали всех уровней спецификации с их заготовками и потребностью. Нажмите на строку, чтобы открыть карточку детали.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalComplect-DetalsNumber"]`
    },
    content: {
      title: '№',
      description: 'Порядковый номер детали в списке.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalComplect-DetalsParentType"]`
    },
    content: {
      title: 'Тип родителя',
      description: 'Тип родительской сущности, в состав которой входит деталь.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalComplect-DetalsParentImage"]`
    },
    content: {
      title: 'Превью родителя',
      description:
        'Превью родительской сущности, в состав которой входит деталь.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalComplect-DetalsParentDesignation"]`
    },
    content: {
      title: 'Обозначение родителя',
      description:
        'Обозначение родительской сущности, в состав которой входит деталь.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalComplect-DetalsParentQuantity"]`
    },
    content: {
      title: 'Кол-во по родителю',
      description:
        'Сколько экземпляров детали нужно для указанного родителя в полной спецификации.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalComplect-DetalsImage"]`
    },
    content: {
      title: 'Фото',
      description: 'Превью детали.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalComplect-DetalsDesignation"]`
    },
    content: {
      title: 'Обозначение',
      description: 'Обозначение детали.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalComplect-DetalsName"]`
    },
    content: {
      title: 'Наименование детали',
      description: 'Наименование детали.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalComplect-DetalsWorkpiece"]`
    },
    content: {
      title: 'Материал заготовки',
      description: 'Материал, из которого изготавливается заготовка детали.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalComplect-DetalsParameters"]`
    },
    content: {
      title: 'Размер заготовки',
      description:
        'Размеры и другие характеристики заготовки детали. Если есть стрелка, нажмите её, чтобы раскрыть все параметры.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalComplect-DetalsNeeds"]`
    },
    content: {
      title: 'Потребность',
      description:
        'Общее количество этой детали по всем её родителям в спецификации.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalComplect-Bought"]`
    },
    content: {
      title: 'Покупные материалы',
      description:
        'Покупные материалы и их количество в спецификации. Нажмите на строку, чтобы открыть карточку материала.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalComplect-BoughtNumber"]`
    },
    content: {
      title: '№',
      description: 'Порядковый номер покупного материала в списке.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalComplect-BoughtName"]`
    },
    content: {
      title: 'Наименование',
      description: 'Наименование покупного материала.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalComplect-BoughtQuantity"]`
    },
    content: {
      title: 'Кол-во',
      description: 'Общее количество покупного материала в спецификации.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalComplect-Raw"]`
    },
    content: {
      title: 'Материалы для деталей',
      description:
        'Материалы заготовок для деталей из спецификации. Нажмите на строку, чтобы открыть карточку материала.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalComplect-RawNumber"]`
    },
    content: {
      title: '№',
      description: 'Порядковый номер материала для деталей в списке.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalComplect-RawName"]`
    },
    content: {
      title: 'Наименование',
      description: 'Наименование материала заготовок.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalComplect-RawParameters"]`
    },
    content: {
      title: 'Параметры',
      description:
        'Суммарные параметры заготовок деталей из этого материала. Площадь в м², масса в кг и длина в м.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalComplect-Consumables"]`
    },
    content: {
      title: 'Расходные материалы',
      description:
        'Расходные материалы, входящие в спецификацию. Нажмите на строку, чтобы открыть карточку материала.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalComplect-ConsumablesNumber"]`
    },
    content: {
      title: '№',
      description: 'Порядковый номер расходного материала в списке.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalComplect-ConsumablesName"]`
    },
    content: {
      title: 'Наименование',
      description: 'Наименование расходного материала.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalComplect-ConsumablesQuantity"]`
    },
    content: {
      title: 'Кол-во',
      description: 'Общее количество расходного материала в спецификации.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalRight-CloseButton"]`
    },
    content: {
      title: 'Крестик в шапке',
      description: 'Закрывает окно полной спецификации.'
    }
  }
];
