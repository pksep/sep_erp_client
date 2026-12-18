import tourActionDescriptions from '@/extensions/tour-action-descriptions.json';
import type { TourStep } from '@/stores/onboarding';

const modalSelector = '[data-tour-id="ModalMaterialInformation-Main"]';
const documentsSelector = `${modalSelector} [data-tour-id="ModalMaterialInformation-Documents"]`;
const providersSelector = `${modalSelector} [data-tour-id="ModalMaterialInformation-Providers"]`;

/**
 * @title Информация о материале
 * @type Modal
 */
export const modalMaterialInformationTour: TourStep[] = [
  {
    attachTo: { element: modalSelector },
    content: {
      title: 'Краткая информация о материале',
      description:
        'В окне можно посмотреть данные материала, его файлы, поставщиков и позиции, в которых он используется.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalMaterialInformation-Name"]`
    },
    content: {
      title: 'Наименование',
      description:
        'Наименование материала. Значок копирования позволяет скопировать текст.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalMaterialInformation-Aliases"]`
    },
    content: {
      title: 'Алиасы',
      description:
        'Дополнительные наименования материала, по которым его можно найти в справочнике. По нажатию на строку раскрывается список. Значок рядом с алиасом копирует его.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalMaterialInformation-Type"]`
    },
    content: {
      title: 'Тип',
      description:
        'Тип материала, например тип профиля заготовки. Значок копирования позволяет скопировать текст.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalMaterialInformation-Subtype"]`
    },
    content: {
      title: 'Подтип',
      description:
        'Подтип материала внутри выбранного типа. Значок копирования позволяет скопировать текст.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalMaterialInformation-Button-PolnayaInformaciya-1"]`
    },
    content: {
      title: 'Полная информация',
      description: 'Открывает полную карточку материала в новой вкладке.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalMaterialInformation-MediaSlider"]`
    },
    content: {
      title: 'Медиафайлы',
      description:
        'Здесь можно просмотреть вложения материала. Стрелки переключают файлы.'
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
      description:
        'По нажатию на имя файла открывается карточка, из которой файл можно открыть или скачать.'
    }
  },
  {
    attachTo: {
      element: `${documentsSelector} [data-tour-id="TableDocument-Column-Stolbec3-3"]`
    },
    content: {
      title: 'Выбор файлов',
      description: 'Флажки отмечают изображения и PDF для печати.'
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
      element: `${providersSelector} [data-tour-id="ModalMaterialInformation-ProvidersTitle"]`
    },
    content: {
      title: 'Поставщики',
      description: 'Компании, указанные как поставщики этого материала.'
    }
  },
  {
    attachTo: {
      element: `${providersSelector} [data-tour-id="GeneralTableProvider-Column-Inn-1"]`
    },
    content: {
      title: 'ИНН',
      description: 'Идентификационный номер налогоплательщика поставщика.'
    }
  },
  {
    attachTo: {
      element: `${providersSelector} [data-tour-id="GeneralTableProvider-Column-Naimenovanie-2"]`
    },
    content: {
      title: 'Наименование поставщика',
      description: 'Название компании-поставщика.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalMaterialInformation-Field-Otsutstvuet-1"]`
    },
    content: {
      title: 'Описание / Примечание',
      description: 'Описание материала или служебное примечание к нему.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="Accessory-Heading"]`
    },
    content: {
      title: 'Принадлежность',
      description:
        'Показывает родительские сущности, в которых используется материал.'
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
      element: `${modalSelector} [data-tour-id="ModalMaterialInformation-Button-IstoriyaIzmenenii-2"]`
    },
    content: {
      title: 'История изменений',
      description: 'Открывает список изменений материала.'
    }
  }
];
