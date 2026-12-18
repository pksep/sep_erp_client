import tourActionDescriptions from '@/extensions/tour-action-descriptions.json';
import type { TourStep } from '@/stores/onboarding';

const modalSelector = '[data-tour-id="ModalCbed-Main"]';
const documentsSelector = `${modalSelector} [data-tour-id="ModalCbed-Documents"]`;
const specificationSelector = `${modalSelector} [data-tour-id="ModalCbed-Specification"]`;

/**
 * @title Сборочная единица
 * @type Modal
 */
export const modalCbedTour: TourStep[] = [
  {
    attachTo: { element: modalSelector },
    content: {
      title: 'Краткая информация о сборочной единице',
      description:
        'В окне можно посмотреть данные сборочной единицы, её файлы, спецификацию и трудоёмкость.'
    }
  },
  {
    attachTo: { element: `${modalSelector} [data-tour-id="ModalCbed-Name"]` },
    content: {
      title: 'Наименование',
      description:
        'Наименование сборочной единицы. Значок копирования позволяет скопировать текст.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalCbed-Designation"]`
    },
    content: {
      title: 'Обозначение',
      description:
        'Обозначение сборочной единицы. Значок копирования позволяет скопировать текст.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalCbed-Discontinued"]`
    },
    content: {
      title: 'Снято с производства',
      description:
        'Отметка установлена, если сборочная единица снята с производства.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalCbed-Button-PolnayaInformaciya-1"]`
    },
    content: {
      title: 'Полная информация',
      description:
        'Открывает полную карточку сборочной единицы в новой вкладке.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalCbed-Button-TehnologicheskiiProcess-2"]`
    },
    content: {
      title: 'Технологический процесс',
      description:
        'Открывает техпроцесс сборочной единицы. В скобках указано количество операций.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalCbed-Button-TehnologicheskiiProcess-3"]`
    },
    content: {
      title: 'Технологический процесс',
      description:
        'Открывает окно, в котором можно добавить операции, если у сборочной единицы ещё нет техпроцесса.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalCbed-Button-Deistvie4-4"]`
    },
    content: {
      title: 'Внешняя ссылка',
      description: 'Кнопка открытия чертежа недоступна.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalCbed-MediaSlider"]`
    },
    content: {
      title: 'Медиафайлы',
      description:
        'Изображения, документы и другие вложения сборочной единицы. Стрелки переключают файлы.'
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
    attachTo: { element: specificationSelector },
    content: {
      title: 'Спецификация',
      description:
        'Сущности, входящие в состав сборочной единицы и необходимые для её изготовления.'
    }
  },
  {
    attachTo: {
      element: `${specificationSelector} [data-tour-id="Specification-Button-PolnayaSpecifikaciya-1"]`
    },
    content: {
      title: 'Полная спецификация',
      description: 'Открывает полный состав сборочной единицы.'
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
        'Количество единиц сущности, необходимое для изготовления одной сборочной единицы.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalCbed-Characteristics"]`
    },
    content: {
      title: 'Характеристики',
      description:
        'Здесь показаны характеристики сборочной единицы и время на её изготовление.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalCbed-CharacteristicName"]`
    },
    content: {
      title: 'Наименование характеристики',
      description: 'В первом столбце указано, какую характеристику измеряют.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalCbed-CharacteristicUnit"]`
    },
    content: {
      title: 'Единица измерения характеристики',
      description: 'Единица, в которой указано значение характеристики.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalCbed-CharacteristicValue"]`
    },
    content: {
      title: 'Значение характеристики',
      description: 'Значение характеристики для открытой сборочной единицы.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalCbed-MetalworkingTime"]`
    },
    content: {
      title: 'Общее время на металлообработку',
      description:
        'Продолжительность металлообработки сборочной единицы в часах.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalCbed-AssemblyTime"]`
    },
    content: {
      title: 'Общее время на сборку',
      description: 'Продолжительность сборки в часах.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalCbed-TotalLaborTime"]`
    },
    content: {
      title: 'Общая трудоёмкость',
      description: 'Сумма времени на металлообработку и сборку в часах.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalCbed-Parameters"]`
    },
    content: {
      title: 'Параметры',
      description:
        'Расчётные параметры сборочной единицы. В каждой строке указаны название, единица измерения и значение.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalCbed-Field-Otsutstvuet-1"]`
    },
    content: {
      title: 'Описание / Примечание',
      description: 'Описание сборочной единицы или служебное примечание к ней.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="Accessory-Heading"]`
    },
    content: {
      title: 'Принадлежность',
      description:
        'Родительские сущности, в состав которых входит эта сборочная единица.'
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
      element: `${modalSelector} [data-tour-id="ModalCbed-Button-Sebestoimost-5"]`
    },
    content: {
      title: 'Себестоимость',
      description: 'Кнопка просмотра себестоимости недоступна.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalCbed-Button-IstoriyaIzmenenii-6"]`
    },
    content: {
      title: 'История изменений',
      description: 'Открывает список изменений сборочной единицы.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalCbed-Button-Komplektaciya-7"]`
    },
    content: {
      title: 'Комплектация',
      description: 'Открывает окно комплектации сборочной единицы.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalCbed-Button-Zakryt-8"]`
    },
    content: {
      title: 'Закрыть',
      description: 'Закрывает карточку сборочной единицы.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalRight-CloseButton"]`
    },
    content: {
      title: 'Крестик в шапке',
      description: 'Закрывает карточку сборочной единицы из верхней части окна.'
    }
  }
];
