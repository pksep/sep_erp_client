import tourActionDescriptions from '@/extensions/tour-action-descriptions.json';
import type { TourStep } from '@/stores/onboarding';

const modalSelector = '[data-tour-id="ModalProduct-Main"]';
const documentsSelector = `${modalSelector} [data-tour-id="ModalProduct-Documents"]`;
const specificationSelector = `${modalSelector} [data-tour-id="ModalProduct-Specification"]`;

/**
 * @title Изделие
 * @type Modal
 */
export const modalProductTour: TourStep[] = [
  {
    attachTo: { element: modalSelector },
    content: {
      title: 'Краткая информация об изделии',
      description:
        'В карточке можно посмотреть данные изделия, его файлы, спецификацию и трудоёмкость.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalProduct-Name"]`
    },
    content: {
      title: 'Наименование',
      description:
        'Наименование изделия. Нажмите значок рядом с названием, чтобы скопировать его.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalProduct-Article"]`
    },
    content: {
      title: 'Артикул',
      description:
        'Уникальное обозначение изделия, предназначенное для использования внешним покупателем. Нажмите значок рядом с артикулом, чтобы скопировать его.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalProduct-Discontinued"]`
    },
    content: {
      title: 'Снято с производства',
      description: 'Отметка установлена, если изделие снято с производства.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalProduct-Button-PolnayaInformaciya-1"]`
    },
    content: {
      title: 'Полная информация',
      description: 'Открывает полную карточку изделия в новой вкладке.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalProduct-Button-TehnologicheskiiProcess-2"]`
    },
    content: {
      title: 'Технологический процесс',
      description:
        'Открывает техпроцесс изделия. В скобках указано количество операций.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalProduct-Button-TehnologicheskiiProcess-3"]`
    },
    content: {
      title: 'Технологический процесс',
      description:
        'Открывает окно, в котором можно добавить операции, если у изделия ещё нет техпроцесса.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalProduct-Button-Deistvie4-4"]`
    },
    content: {
      title: 'Внешняя ссылка',
      description: 'Кнопка перехода по внешней ссылке недоступна.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalProduct-MediaSlider"]`
    },
    content: {
      title: 'Медиафайлы',
      description:
        'Изображения, документы и другие вложения изделия. Стрелки переключают файлы.'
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
      description: 'Нажмите на имя файла, чтобы открыть его.'
    }
  },
  {
    attachTo: {
      element: `${documentsSelector} [data-tour-id="TableDocument-Column-Stolbec3-3"]`
    },
    content: {
      title: 'Выбор файлов',
      description:
        'Отметьте файлы для печати. Флажок в заголовке столбца выбирает все доступные для печати файлы.'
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
    attachTo: { element: specificationSelector },
    content: {
      title: 'Спецификация',
      description:
        'Сборочные единицы, детали, покупные детали и материалы, необходимые для изготовления изделия.'
    }
  },
  {
    attachTo: {
      element: `${specificationSelector} [data-tour-id="Specification-Button-PolnayaSpecifikaciya-1"]`
    },
    content: {
      title: 'Полная спецификация',
      description: 'Открывает полный состав изделия.'
    }
  },
  {
    attachTo: {
      element: `${specificationSelector} [data-tour-id="TableSpecification-Column-Element-1"]`
    },
    content: {
      title: '№ позиции',
      description: 'Порядковый номер строки в таблице.'
    }
  },
  {
    attachTo: {
      element: `${specificationSelector} [data-tour-id="TableSpecification-Column-Oboznachenie-2"]`
    },
    content: {
      title: 'Обозначение',
      description: 'Обозначение сущности в спецификации.'
    }
  },
  {
    attachTo: {
      element: `${specificationSelector} [data-tour-id="TableSpecification-Column-Naimenovanie-3"]`
    },
    content: {
      title: 'Наименование сущности',
      description: 'Наименование сущности в спецификации.'
    }
  },
  {
    attachTo: {
      element: `${specificationSelector} [data-tour-id="TableSpecification-Column-Ei-4"]`
    },
    content: {
      title: 'Единица измерения',
      description: 'Единица измерения сущности в спецификации.'
    }
  },
  {
    attachTo: {
      element: `${specificationSelector} [data-tour-id="TableSpecification-Column-KolVo-5"]`
    },
    content: {
      title: 'Количество',
      description:
        'Количество единиц сущности, необходимое для изготовления одного изделия.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalProduct-Characteristics"]`
    },
    content: {
      title: 'Характеристики',
      description:
        'Здесь показаны характеристики изделия и время на его изготовление.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalProduct-CharacteristicName"]`
    },
    content: {
      title: 'Наименование характеристики',
      description: 'В первом столбце указано, какую характеристику измеряют.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalProduct-CharacteristicUnit"]`
    },
    content: {
      title: 'Единица измерения характеристики',
      description: 'Единица, в которой указано значение характеристики.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalProduct-CharacteristicValue"]`
    },
    content: {
      title: 'Значение характеристики',
      description: 'Значение характеристики для открытого изделия.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalProduct-MetalworkingTime"]`
    },
    content: {
      title: 'Общее время на металлообработку',
      description: 'Продолжительность металлообработки изделия в часах.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalProduct-AssemblyTime"]`
    },
    content: {
      title: 'Общее время на сборку',
      description: 'Продолжительность сборки изделия в часах.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalProduct-TotalLaborTime"]`
    },
    content: {
      title: 'Общая трудоёмкость',
      description: 'Сумма времени на металлообработку и сборку в часах.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalProduct-Parameters"]`
    },
    content: {
      title: 'Параметры',
      description: 'Расчётные параметры изделия.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalProduct-Field-Otsutstvuet-1"]`
    },
    content: {
      title: 'Описание / Примечание',
      description: 'Описание изделия или служебное примечание к нему.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalProduct-Button-Sebestoimost-5"]`
    },
    content: {
      title: 'Себестоимость',
      description: 'Кнопка просмотра себестоимости недоступна.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalProduct-Button-IstoriyaIzmenenii-6"]`
    },
    content: {
      title: 'История изменений',
      description: 'Открывает список изменений по этому изделию.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalProduct-Button-Komplektaciya-7"]`
    },
    content: {
      title: 'Комплектация',
      description: 'Открывает окно комплектации изделия.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalProduct-Button-Zakryt-8"]`
    },
    content: {
      title: 'Закрыть',
      description: 'Закрывает карточку изделия.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalRight-CloseButton"]`
    },
    content: {
      title: 'Крестик в шапке',
      description: 'Закрывает карточку изделия из верхней части окна.'
    }
  }
];
