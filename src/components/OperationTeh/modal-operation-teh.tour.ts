import type { TourStep } from '@/stores/onboarding';

const modalSelector = '[data-tour-id="ModalOperationTeh-Main"]';

/**
 * @title Тип операции техпроцесса
 * @type Modal
 */
export const modalOperationTehTour: TourStep[] = [
  {
    attachTo: { element: modalSelector },
    content: {
      title: 'Тип операции техпроцесса',
      description:
        'В карточке можно создать или отредактировать тип операции. Для него задают подразделения, правила учёта времени, ответственных и оборудование.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalOperationTeh-Field-VvediteNaimenovanie-1"]`
    },
    content: {
      title: 'Наименование',
      description: 'Название типа операции в справочнике.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalOperationTeh-Filter-TipRascheta-1"]`
    },
    content: {
      title: 'Тип расчёта',
      description:
        'Определяет способ расчёта начала работ для операций этого типа.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalOperationTeh-Subdivisions"]`
    },
    content: {
      title: 'Выбор подразделения',
      description:
        'Подразделения, в которых используется тип операции. Доступны сборка, металлообработка и склад.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalOperationTeh-WorkHours"]`
    },
    content: {
      title: 'Учёт выработки сотрудником в нормо-часах',
      description:
        'Отмеченные виды времени учитываются в выработке сотрудника. Доступны подготовительное, вспомогательное и основное время.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalOperationTeh-Cnc"]`
    },
    content: {
      title: 'С ЧПУ',
      description:
        'Отметка обозначает операции с числовым программным управлением.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalOperationTeh-Cut"]`
    },
    content: {
      title: 'Вид резки',
      description:
        'Для операции задаётся резка круга или профиля либо листовая резка.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalOperationTeh-Filter-Otvetstvennye-2"]`
    },
    content: {
      title: 'Ответственные',
      description:
        'Сотрудники, назначенные ответственными за операции этого типа.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalOperationTeh-PreparationTime"]`
    },
    content: {
      title: 'Подготовительное время (мин)',
      description: 'Подготовительное время операции в минутах.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalOperationTeh-AuxiliaryTime"]`
    },
    content: {
      title: 'Вспомогательное время (мин)',
      description: 'Вспомогательное время операции в минутах.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalOperationTeh-EquipmentTable"]`
    },
    content: {
      title: 'Оборудование',
      description: 'Список оборудования, связанного с типом операции.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalOperationTeh-EquipmentOrder"]`
    },
    content: {
      title: 'Порядок оборудования',
      description: 'Перемещение строки меняет порядок оборудования в списке.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalOperationTeh-EquipmentName"]`
    },
    content: {
      title: 'Наименование оборудования',
      description: 'Наименование единицы оборудования из базы.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalOperationTeh-EquipmentRemove"]`
    },
    content: {
      title: 'Убрать оборудование',
      description: 'Убирает оборудование из списка типа операции.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalOperationTeh-Button-DobavitIzBazy-1"]`
    },
    content: {
      title: 'Добавить из базы',
      description: 'Открывает выбор оборудования из базы.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalOperationTeh-Button-Otmenit-2"]`
    },
    content: {
      title: 'Отменить',
      description: 'Закрывает форму без сохранения изменений.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalOperationTeh-Button-Sohranit-3"]`
    },
    content: {
      title: 'Сохранить',
      description: 'Сохраняет настройки типа операции.'
    }
  }
];
