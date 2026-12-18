import tourActionDescriptions from '@/extensions/tour-action-descriptions.json';
import type { TourStep } from '@/stores/onboarding';

const modalSelector = '[data-tour-id="ModalDetal-Main"]';
const documentsSelector = `${modalSelector} [data-tour-id="ModalDetal-Documents"]`;

/**
 * @title Деталь
 * @type Modal
 */
export const modalDetalTour: TourStep[] = [
  {
    attachTo: { element: modalSelector },
    content: {
      title: 'Краткая информация о детали',
      description:
        'В окне показаны данные и характеристики детали, параметры её заготовки и прикреплённые файлы.'
    }
  },
  {
    attachTo: { element: `${modalSelector} [data-tour-id="ModalDetal-Name"]` },
    content: {
      title: 'Наименование',
      description:
        'Наименование детали. Значок копирования позволяет скопировать текст.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalDetal-Designation"]`
    },
    content: {
      title: 'Обозначение',
      description:
        'Обозначение детали. Значок копирования позволяет скопировать текст.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalDetal-Discontinued"]`
    },
    content: {
      title: 'Снято с производства',
      description: 'Отметка установлена, если деталь снята с производства.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalDetal-Button-PolnayaInformaciya-1"]`
    },
    content: {
      title: 'Полная информация',
      description: 'Открывает полную карточку детали в новой вкладке.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalDetal-Button-TehnologicheskiiProcess-2"]`
    },
    content: {
      title: 'Технологический процесс',
      description: 'Открывает техпроцесс детали со списком операций.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalDetal-Button-TehnologicheskiiProcess-3"]`
    },
    content: {
      title: 'Технологический процесс',
      description:
        'Открывает окно, в котором можно добавить операции, если у детали ещё нет техпроцесса. В скобках указано количество операций.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalDetal-Button-Deistvie4-4"]`
    },
    content: {
      title: 'Внешняя ссылка',
      description: 'Кнопка перехода по внешней ссылке недоступна.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalDetal-MediaSlider"]`
    },
    content: {
      title: 'Медиафайлы',
      description:
        'Изображения, документы и другие вложения детали. Стрелки переключают файлы.'
    }
  },
  {
    attachTo: {
      element: `${documentsSelector} [data-tour-id="TableDocument-Column-Element-1"]`
    },
    content: {
      title: '№ файла',
      description: 'Порядковый номер строки в таблице.'
    }
  },
  {
    attachTo: {
      element: `${documentsSelector} [data-tour-id="TableDocument-Column-Faily-2"]`
    },
    content: {
      title: 'Файлы',
      description: 'По нажатию на имя файла открывается файл.'
    }
  },
  {
    attachTo: {
      element: `${documentsSelector} [data-tour-id="TableDocument-Column-Stolbec3-3"]`
    },
    content: {
      title: 'Выбор файлов',
      description: 'Флажки отмечают файлы для печати.'
    }
  },
  {
    attachTo: {
      element: `${documentsSelector} [data-tour-id="TableDocument-Button-Pechat-1"]`
    },
    content: {
      title: 'Печать',
      description: tourActionDescriptions.printSelectedFiles
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalDetal-Characteristics"]`
    },
    content: {
      title: 'Характеристики',
      description: 'Здесь показаны масса детали и данные о её заготовке.'
    }
  },
  {
    attachTo: { element: `${modalSelector} [data-tour-id="ModalDetal-Mass"]` },
    content: {
      title: 'Масса (кг)',
      description: 'Масса готовой детали в килограммах.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalDetal-WorkpieceMaterial"]`
    },
    content: {
      title: 'Материал',
      description: 'Основной материал заготовки для детали.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalDetal-WorkpieceMass"]`
    },
    content: {
      title: 'Масса заготовки (кг)',
      description: 'Масса заготовки детали в килограммах.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalDetal-WorkpieceCharacteristics"]`
    },
    content: {
      title: 'Характеристики заготовки',
      description:
        'Размеры и другие параметры исходной заготовки, используемой для изготовления детали. Рядом со значениями указаны единицы измерения.'
    }
  },
  {
    attachTo: { element: `${modalSelector} [data-tour-id="TableZag-Toggle"]` },
    content: {
      title: 'Развернуть характеристики заготовки',
      description:
        'Раскрывает оставшиеся параметры заготовки. Повторное нажатие сворачивает таблицу.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalDetal-Field-Otsutstvuet-1"]`
    },
    content: {
      title: 'Описание / Примечание',
      description: 'Описание детали или служебное примечание к ней.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="Accessory-Heading"]`
    },
    content: {
      title: 'Принадлежность',
      description: 'Родительские сущности, в состав которых входит деталь.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="Accessory-OpenGroup"] [data-tour-id="Accessory-Column-Number"]`
    },
    content: {
      title: '№',
      description: 'Порядковый номер строки в таблице.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="Accessory-OpenGroup"] [data-tour-id="Accessory-Column-designation"]`
    },
    content: {
      title: 'Обозначение',
      description: 'Обозначение родительской сущности.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="Accessory-OpenGroup"] [data-tour-id="Accessory-Column-name"]`
    },
    content: {
      title: 'Наименование',
      description: 'Наименование родительской сущности.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalDetal-Button-Sebestoimost-5"]`
    },
    content: {
      title: 'Себестоимость',
      description: 'Кнопка просмотра себестоимости недоступна.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalDetal-Button-IstoriyaIzmenenii-6"]`
    },
    content: {
      title: 'История изменений',
      description: 'Открывает список изменений детали.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalRight-CloseButton"]`
    },
    content: {
      title: 'Крестик в шапке',
      description: 'Закрывает карточку детали из верхней части окна.'
    }
  }
];
