import tourActionDescriptions from '@/extensions/tour-action-descriptions.json';
import type { TourStep } from '@/stores/onboarding';

const modalSelector = '[data-tour-id="ModalAddOperation-Main"]';

/**
 * @title Добавление операции
 * @type Modal
 */
export const modalAddOperationTour: TourStep[] = [
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalAddOperation-Heading"]`
    },
    content: {
      title: 'Операция технологического процесса',
      description:
        'В этом окне можно добавить или изменить операцию, указать время и подобрать оборудование, инструмент и оснастку.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalAddOperation-OperationType"]`
    },
    content: {
      title: 'Тип операции',
      description:
        'Выберите тип операции из справочника. По нему заполняются подготовительное и вспомогательное время и определяется способ расчёта начала работ.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalAddOperation-WorkStart"]`
    },
    content: {
      title: 'Расчёт начала работ',
      description:
        'Показывает, как для выбранного типа операции определяется дата начала работ. Настройка задаётся в справочнике типов операций.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalAddOperation-PreparationTime"]`
    },
    content: {
      title: 'Подготовительное время, н.м.',
      description:
        'Время на подготовку к операции. При выборе типа операции подставляется его норматив.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalAddOperation-AuxiliaryTime"]`
    },
    content: {
      title: 'Вспомогательное время, н.м.',
      description:
        'Время на вспомогательные действия при выполнении операции. При выборе типа операции подставляется его норматив.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalAddOperation-MainTime"]`
    },
    content: {
      title: 'Основное время, н.м.',
      description: 'Укажите время выполнения основной работы по операции.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalAddOperation-TotalTime"]`
    },
    content: {
      title: 'Общее время',
      description:
        'Сумма подготовительного, вспомогательного и основного времени для этой операции.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalAddOperation-Equipment"]`
    },
    content: {
      title: 'Выбранное оборудование',
      description: 'Оборудование, необходимое для выполнения операции.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalAddOperation-AddEquipment"]`
    },
    content: {
      title: 'Добавить оборудование',
      description:
        'Открывает базу оборудования. Выберите нужное оборудование и подтвердите выбор.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalAddOperation-Tools"]`
    },
    content: {
      title: 'Выбранные инструменты',
      description: 'Инструменты, необходимые для выполнения операции.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalAddOperation-AddTools"]`
    },
    content: {
      title: 'Добавить инструменты',
      description: 'Открывает список инструментов для выбора.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalAddOperation-Tooling"]`
    },
    content: {
      title: 'Выбранная оснастка',
      description: 'Оснастка, необходимая для выполнения операции.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalAddOperation-AddTooling"]`
    },
    content: {
      title: 'Добавить оснастку',
      description: 'Открывает список оснастки для выбора.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalAddOperation-MeasuringTools"]`
    },
    content: {
      title: 'Выбранный мерительный инструмент',
      description:
        'Инструменты, которыми выполняют измерения и проверяют результат операции.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalAddOperation-AddMeasuringTools"]`
    },
    content: {
      title: 'Добавить мерительный инструмент',
      description: 'Открывает список мерительных инструментов для выбора.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalAddOperation-Description"]`
    },
    content: {
      title: 'Описание / Примечание',
      description: 'Описание операции или служебное примечание к ней.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalAddOperation-Cancel"]`
    },
    content: {
      title: 'Отменить',
      description: 'Закрывает окно без сохранения изменений.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalAddOperation-Save"]`
    },
    content: {
      title: 'Сохранить',
      description:
        'Добавляет новую операцию в техпроцесс или сохраняет изменения существующей операции.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalAddOperation-Print"]`
    },
    content: {
      title: 'Печать',
      description: `Сначала сохраните операцию и её изменения. ${tourActionDescriptions.printWithColumns}`
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalAddOperation-ExcelExport"]`
    },
    content: {
      title: 'Экспорт в Excel',
      description: `Сначала сохраните операцию и её изменения. ${tourActionDescriptions.exportWithColumns}`
    }
  }
];
