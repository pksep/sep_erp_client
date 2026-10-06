import type { TourStep } from '@/stores/onboarding';

/**
 * @title Комплект/спецификация изделия
 * @type Modal
 */
export const modalComplectTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalComplect-Main"]' },
    content: {
      title: 'Комплект/спецификация изделия',
      description:
        'Основные элементы модального окна «Комплект/спецификация изделия».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalComplect-Button-Pechat-1"]' },
    content: {
      title: 'Печать',
      description: 'Вывод списка задач на печать.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalComplect-Column-Element-1"]' },
    content: {
      title: '№',
      description: 'Порядковый номер в списке.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalComplect-Column-TipRoditelya-2"]'
    },
    content: {
      title: 'Тип родителя',
      description: 'Тип родителя для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalComplect-Column-IzobrazhenieRoditelya-3"]'
    },
    content: {
      title: 'Изображение родителя',
      description: 'Изображение родителя для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalComplect-Column-OboznachenieRoditelya-4"]'
    },
    content: {
      title: 'Обозначение родителя',
      description: 'Обозначение родителя для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalComplect-Column-KolVoPoRoditelyu-5"]'
    },
    content: {
      title: 'Кол-во по родителю',
      description: 'Кол-во по родителю для текущей записи.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalComplect-Column-Foto-6"]' },
    content: {
      title: 'Фото',
      description: 'Фото для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalComplect-Column-Oboznachenie-7"]'
    },
    content: {
      title: 'Обозначение',
      description: '"Обозначение сущности."'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalComplect-Column-NaimenovanieSb-8"]'
    },
    content: {
      title: 'Наименование СБ',
      description: 'Наименование СБ для текущей записи.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalComplect-Column-Potrebnost-9"]' },
    content: {
      title: 'Потребность',
      description: 'Потребность на родителя.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalComplect-Column-Element-10"]' },
    content: {
      title: '№',
      description: 'Порядковый номер в списке.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalComplect-Column-TipRoditelya-11"]'
    },
    content: {
      title: 'Тип родителя',
      description: 'Тип родителя для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalComplect-Column-IzobrazhenieRoditelya-12"]'
    },
    content: {
      title: 'Изображение родителя',
      description: 'Изображение родителя для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalComplect-Column-OboznachenieRoditelya-13"]'
    },
    content: {
      title: 'Обозначение родителя',
      description: 'Обозначение родителя для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalComplect-Column-KolVoPoRoditelyu-14"]'
    },
    content: {
      title: 'Кол-во по родителю',
      description: 'Кол-во по родителю для текущей записи.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalComplect-Column-Foto-15"]' },
    content: {
      title: 'Фото',
      description: 'Фото для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalComplect-Column-Oboznachenie-16"]'
    },
    content: {
      title: 'Обозначение',
      description: '"Обозначение сущности."'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalComplect-Column-NaimenovanieDetali-17"]'
    },
    content: {
      title: 'Наименование детали',
      description: 'Наименование детали для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalComplect-Column-MaterialZagotovki-18"]'
    },
    content: {
      title: 'Материал заготовки',
      description: 'Материал заготовки для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalComplect-Column-RazmerZagotovki-19"]'
    },
    content: {
      title: 'Размер заготовки',
      description: 'Размер заготовки для текущей записи.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalComplect-Column-Potrebnost-20"]'
    },
    content: {
      title: 'Потребность',
      description: 'Потребность на родителя.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalComplect-Column-Element-21"]' },
    content: {
      title: '№',
      description: 'Порядковый номер в списке.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalComplect-Column-Naimenovanie-22"]'
    },
    content: {
      title: 'Наименование',
      description: 'Наименование детали'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalComplect-Column-KolVo-23"]' },
    content: {
      title: 'Кол-во',
      description: 'Заказанное кол-во по ЗП и по ЗС'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalComplect-Column-Element-24"]' },
    content: {
      title: '№',
      description: 'Порядковый номер в списке.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalComplect-Column-Naimenovanie-25"]'
    },
    content: {
      title: 'Наименование',
      description: 'Наименование детали'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalComplect-Column-Parametry-26"]' },
    content: {
      title: 'Параметры',
      description: 'Параметры для текущей записи.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalComplect-Column-Element-27"]' },
    content: {
      title: '№',
      description: 'Порядковый номер в списке.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalComplect-Column-Naimenovanie-28"]'
    },
    content: {
      title: 'Наименование',
      description: 'Наименование детали'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalComplect-Column-KolVo-29"]' },
    content: {
      title: 'Кол-во',
      description: 'Заказанное кол-во по ЗП и по ЗС'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalMaterialInformation-Button-PolnayaInformaciya-1"]'
    },
    content: {
      title: 'Полная информация',
      description: 'Выполняет действие «Полная информация».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalMaterialInformation-Field-Otsutstvuet-1"]'
    },
    content: {
      title: 'Отсутствует',
      description: 'Поле «Отсутствует».'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalMaterialInformation-Button-IstoriyaIzmenenii-2"]'
    },
    content: {
      title: 'История изменений',
      description: 'Выполняет действие «История изменений».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="GeneralTableProvider-Column-Inn-1"]' },
    content: {
      title: 'ИНН',
      description: 'Идентификационный номер налогоплательщика.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="GeneralTableProvider-Column-Naimenovanie-2"]'
    },
    content: {
      title: 'Наименование',
      description: 'Наименование детали'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TableDocument-Column-Element-1"]' },
    content: {
      title: '№',
      description: 'Порядковый номер в списке.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TableDocument-Column-Faily-2"]' },
    content: {
      title: 'Файлы',
      description: 'Файлы, прикреплённые к текущей записи.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TableDocument-Column-Stolbec3-3"]' },
    content: {
      title: 'Служебный столбец',
      description:
        'Выбор записи или доступ к дополнительным действиям со строкой.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TableDocument-Button-Pechat-1"]' },
    content: {
      title: 'Печать',
      description: 'Вывод списка задач на печать.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TableDocument-Button-Udalit-2"]' },
    content: {
      title: 'Удалить',
      description: 'Удаление выбранной записи.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalOpenFile-Button-Otkryt-1"]' },
    content: {
      title: 'Открыть',
      description: 'Выполняет действие «Открыть».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalOpenFile-Button-Skachat-2"]' },
    content: {
      title: 'Скачать',
      description: 'Выполняет действие «Скачать».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalOpenFile-Button-Pechat-3"]' },
    content: {
      title: 'Печать',
      description: 'Вывод списка задач на печать.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalOpenFile-Button-IstoriyaIzmenenii-4"]'
    },
    content: {
      title: 'История изменений',
      description: 'Выполняет действие «История изменений».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalOpenFile-Button-Prinadlezhnost-5"]'
    },
    content: {
      title: 'Принадлежность',
      description: 'Выполняет действие «Принадлежность».'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOpenFile-Button-ProsmotretDrugieVersiiDokumenta-6"]'
    },
    content: {
      title: 'Просмотреть другие версии документа',
      description: 'Выполняет действие «Просмотреть другие версии документа».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalOpenFile-Button-Redaktirovat-7"]'
    },
    content: {
      title: 'Редактировать',
      description:
        'Редактирование выбранного заказа. Требуется выбор позиции в таблице.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalOpenFile-Field-Pole1-1"]' },
    content: {
      title: 'Поле 1',
      description: 'Поле «Поле 1».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalOpenFile-Filter-Otvetstvennyi-1"]'
    },
    content: {
      title: 'Ответственный:',
      description: 'Фильтрация данных по значению «Ответственный:».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalOpenFile-Field-VvediteNaimenovanie-2"]'
    },
    content: {
      title: 'Введите наименование',
      description: 'Поле «Введите наименование».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalOpenFile-Button-Otmena-8"]' },
    content: {
      title: 'Отмена',
      description: 'Выполняет действие «Отмена».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalOpenFile-Button-Sohranit-9"]' },
    content: {
      title: 'Сохранить',
      description: 'Сохранение внесённых изменений.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Accessory-Column-Element-1"]' },
    content: {
      title: '№',
      description: 'Порядковый номер в списке.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Accessory-Column-Stolbec2-2"]' },
    content: {
      title: 'Служебный столбец',
      description:
        'Выбор записи или доступ к дополнительным действиям со строкой.'
    }
  }
];
