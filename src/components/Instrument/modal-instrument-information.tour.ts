import tourActionDescriptions from '@/extensions/tour-action-descriptions.json';
import type { TourStep } from '@/stores/onboarding';

const modalSelector = '[data-tour-id="ModalInstrumentInformation-Main"]';
const documentsSelector = `${modalSelector} [data-tour-id="ModalInstrumentInformation-Documents"]`;
const providersSelector = `${modalSelector} [data-tour-id="ModalInstrumentInformation-Providers"]`;

/**
 * @title Информация об инструменте
 * @type Modal
 */
export const modalInstrumentInformationTour: TourStep[] = [
  {
    attachTo: { element: modalSelector },
    content: {
      title: 'Краткая информация об инструменте или оснастке',
      description:
        'В карточке можно посмотреть наименование, тип и подтип позиции, её файлы и поставщиков.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalInstrumentInformation-Name"]`
    },
    content: {
      title: 'Наименование',
      description:
        'Наименование инструмента или оснастки. Нажмите значок рядом с ним, чтобы скопировать название.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalInstrumentInformation-Type"]`
    },
    content: {
      title: 'Тип',
      description:
        'Тип, к которому относится инструмент или оснастка. Нажмите значок рядом, чтобы скопировать значение.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalInstrumentInformation-Subtype"]`
    },
    content: {
      title: 'Подтип',
      description:
        'Подтип инструмента или оснастки внутри указанного типа. Нажмите значок рядом, чтобы скопировать значение.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalInstrumentInformation-Button-PolnayaInformaciya-1"]`
    },
    content: {
      title: 'Полная информация',
      description: 'Открывает полную карточку позиции в новой вкладке.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalInstrumentInformation-MediaSlider"]`
    },
    content: {
      title: 'Медиафайлы',
      description:
        'Здесь можно просмотреть вложения. Стрелки переключают файлы.'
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
        'Нажмите на имя файла, чтобы открыть его карточку. В карточке можно открыть или скачать файл.'
    }
  },
  {
    attachTo: {
      element: `${documentsSelector} [data-tour-id="TableDocument-Column-Stolbec3-3"]`
    },
    content: {
      title: 'Выбор файлов',
      description:
        'Отметьте изображения или PDF, которые хотите напечатать. Флажок в заголовке выбирает все файлы, доступные для печати.'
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
      element: `${providersSelector} [data-tour-id="ModalInstrumentInformation-ProvidersTitle"]`
    },
    content: {
      title: 'Поставщики',
      description: 'Компании, указанные как поставщики этой позиции.'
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
      element: `${modalSelector} [data-tour-id="ModalInstrumentInformation-Field-Otsutstvuet-1"]`
    },
    content: {
      title: 'Описание / Примечание',
      description:
        'Описание инструмента или оснастки либо служебное примечание к позиции.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalInstrumentInformation-Button-IstoriyaIzmenenii-2"]`
    },
    content: {
      title: 'История изменений',
      description: 'Открывает окно «История изменений».'
    }
  }
];
