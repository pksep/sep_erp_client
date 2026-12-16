import tourActionDescriptions from '@/extensions/tour-action-descriptions.json';
import type { TourStep } from '@/stores/onboarding';

const modalSelector = '[data-tour-id="ModalInventaryInformation-Main"]';
const documentsSelector = `${modalSelector} [data-tour-id="ModalInventaryInformation-Documents"]`;
const providersSelector = `${modalSelector} [data-tour-id="ModalInventaryInformation-Providers"]`;

/**
 * @title Информация о технике и инвентаре
 * @type Modal
 */
export const modalInformationTour: TourStep[] = [
  {
    attachTo: { element: modalSelector },
    content: {
      title: 'Краткая информация о технике и инвентаре',
      description:
        'В карточке можно посмотреть наименование, тип и подтип позиции, её файлы и поставщиков.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalInventaryInformation-Name"]`
    },
    content: {
      title: 'Наименование',
      description:
        'Наименование техники или инвентаря. Нажмите значок рядом с ним, чтобы скопировать название.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalInventaryInformation-Type"]`
    },
    content: {
      title: 'Тип',
      description:
        'Тип, к которому относится позиция. Нажмите значок рядом, чтобы скопировать значение.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalInventaryInformation-Subtype"]`
    },
    content: {
      title: 'Подтип',
      description:
        'Подтип техники или инвентаря внутри указанного типа. Нажмите значок рядом, чтобы скопировать значение.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalInformation-Button-PolnayaInformaciya-1"]`
    },
    content: {
      title: 'Полная информация',
      description: 'Открывает полную карточку позиции в текущей вкладке.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalInventaryInformation-MediaSlider"]`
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
      element: `${providersSelector} [data-tour-id="ModalInventaryInformation-ProvidersTitle"]`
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
      element: `${modalSelector} [data-tour-id="ModalInformation-Field-Otsutstvuet-1"]`
    },
    content: {
      title: 'Описание / Примечание',
      description:
        'Описание техники или инвентаря либо служебное примечание к позиции.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalInformation-Button-IstoriyaIzmenenii-2"]`
    },
    content: {
      title: 'История изменений',
      description: 'Открывает список изменений выбранной позиции.'
    }
  }
];
