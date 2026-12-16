import type { TourStep } from '@/stores/onboarding';

const modalSelector = '[data-tour-id="ModalContact-Main"]';

/**
 * @title Контакт
 * @type Modal
 */
export const modalContactTour: TourStep[] = [
  {
    attachTo: { element: modalSelector },
    content: {
      title: 'Контакт',
      description:
        'В карточке контакта можно посмотреть или обновить ФИО, должность, способы связи и список связанных компаний.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalContact-Field-VvediteFio-1"]`
    },
    content: {
      title: 'ФИО',
      description: 'Фамилия, имя и отчество контакта.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalContact-Field-VvediteDolzhnost-2"]`
    },
    content: {
      title: 'Должность',
      description: 'Должность контакта в компании.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalContact-Attention"]`
    },
    content: {
      title: 'Выделить в поиске',
      description:
        'Отметьте контакт, чтобы выделить его в базе и находить через фильтр по отметке.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalContact-Requisites"]`
    },
    content: {
      title: 'Контактные данные',
      description: 'В таблице указаны способы связи и другие контактные данные.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="RequisiteTable-Column-Stolbec1-1"]`
    },
    content: {
      title: 'Тип реквизита',
      description:
        'Указывает, какие данные записаны в строке, например телефон, адрес или электронная почта.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="RequisiteTable-Field-Pole1-1"]`
    },
    content: {
      title: 'Значение реквизита',
      description: 'Введите данные в соответствии с типом реквизита.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="RequisiteTable-OptionalType"]`
    },
    content: {
      title: 'Выбрать тип реквизита',
      description: 'Выберите тип дополнительного реквизита.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="RequisiteTable-Remove"]`
    },
    content: {
      title: 'Убрать реквизит',
      description: 'Убирает дополнительный реквизит из карточки.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="RequisiteTable-Button-Dobavit-2"]`
    },
    content: {
      title: 'Добавить реквизит',
      description:
        'Добавляет строку для дополнительных данных. В новой строке выберите тип реквизита и укажите значение.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalContact-Field-Pole3-3"]`
    },
    content: {
      title: 'Описание/Примечание',
      description: 'Описание контакта или служебное примечание к нему.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalContact-Companies"]`
    },
    content: {
      title: 'Компании',
      description:
        'В таблице перечислены компании, связанные с контактом. Дважды нажмите на строку, чтобы открыть карточку компании.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="AttachCompanyComponent-Column-Element-1"]`
    },
    content: {
      title: '№',
      description: 'Порядковый номер строки в таблице.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="AttachCompanyComponent-Column-Naimenovanie-2"]`
    },
    content: {
      title: 'Наименование',
      description: 'Название связанной компании.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="AttachCompanyComponent-Button-Deistvie1-1"]`
    },
    content: {
      title: 'Убрать компанию',
      description: 'Убирает компанию из списка связанных с контактом.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="AttachCompanyComponent-Button-DobavitIzBazy-2"]`
    },
    content: {
      title: 'Добавить из базы',
      description: 'Открывает список компаний для привязки к контакту.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalContact-Button-Otmenit-1"]`
    },
    content: {
      title: 'Отменить',
      description: 'Закрывает карточку контакта.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalContact-Button-Redaktirovat-2"]`
    },
    content: {
      title: 'Редактировать',
      description: 'Открывает поля карточки для изменения.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalContact-Button-Otmenit-4"]`
    },
    content: {
      title: 'Отменить',
      description: 'Отменяет изменения в форме.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalContact-Create"]`
    },
    content: {
      title: 'Создать',
      description: 'Создаёт новый контакт с указанными данными.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalContact-Save"]`
    },
    content: {
      title: 'Сохранить',
      description: 'Сохраняет изменения в карточке контакта.'
    }
  }
];
