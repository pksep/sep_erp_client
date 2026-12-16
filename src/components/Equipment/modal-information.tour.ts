import tourActionDescriptions from '@/extensions/tour-action-descriptions.json';
import type { TourStep } from '@/stores/onboarding';

const modalSelector = '[data-tour-id="ModalEquipmentInformation-Main"]';
const documentsSelector = `${modalSelector} [data-tour-id="ModalEquipmentInformation-Documents"]`;
const providersSelector = `${modalSelector} [data-tour-id="ModalEquipmentInformation-Providers"]`;

/**
 * @title Информация об оборудовании
 * @type Modal
 */
export const modalInformationTour: TourStep[] = [
  {
    attachTo: { element: modalSelector },
    content: {
      title: 'Краткая информация об оборудовании',
      description:
        'В карточке можно посмотреть наименование, тип и подтип оборудования, его файлы и поставщиков.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalEquipmentInformation-Name"]`
    },
    content: {
      title: 'Наименование',
      description:
        'Наименование оборудования. Нажмите значок рядом с ним, чтобы скопировать название.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalEquipmentInformation-Type"]`
    },
    content: {
      title: 'Тип',
      description:
        'Тип оборудования. Нажмите значок рядом, чтобы скопировать значение.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalEquipmentInformation-Subtype"]`
    },
    content: {
      title: 'Подтип',
      description:
        'Подтип оборудования внутри указанного типа. Нажмите значок рядом, чтобы скопировать значение.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalInformation-Button-PolnayaInformaciya-1"]`
    },
    content: {
      title: 'Полная информация',
      description: 'Открывает полную карточку оборудования в новой вкладке.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalEquipmentInformation-MediaSlider"]`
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
      element: `${providersSelector} [data-tour-id="ModalEquipmentInformation-ProvidersTitle"]`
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
      element: `${modalSelector} [data-tour-id="ModalInformation-Field-Otsutsvuet-1"]`
    },
    content: {
      title: 'Описание / Примечание',
      description: 'Описание оборудования или служебное примечание к нему.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalInformation-Button-IstoriyaIzmenenii-2"]`
    },
    content: {
      title: 'История изменений',
      description: 'Открывает список изменений оборудования.'
    }
  }
];
