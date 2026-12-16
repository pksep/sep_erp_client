import tourActionDescriptions from '@/extensions/tour-action-descriptions.json';
import type { TourStep } from '@/stores/onboarding';

/**
 * @title Накладная
 * @type Modal
 */
export const modalUpComingTour: TourStep[] = [
  {
    attachTo: {
      element: '[data-tour-id="ModalUpComing-Main"]'
    },
    content: {
      title: 'Накладная',
      description:
        'В окне показан сохранённый приход на склад. Доступны позиции накладной, её вложения, примечание, печать и экспорт.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalUpComing-Main"] [data-tour-id="ModalUpComing-Provider"]'
    },
    content: {
      title: 'Поставщик',
      description:
        'Компания или производственное направление, от которого оформлен приход.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalUpComing-Main"] [data-tour-id="ModalUpComing-Table"]'
    },
    content: {
      title: 'Выбранные позиции',
      description:
        'В таблице показаны оприходованные позиции и их количество. Для прихода от поставщика также указаны единицы измерения, примечания и суммы.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalUpComing-Main"] [data-tour-id="UpComingTable-Column-Oboznachenie-1"]'
    },
    content: {
      title: 'Обозначение',
      description: 'Обозначение оприходованной позиции.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalUpComing-Main"] [data-tour-id="UpComingTable-Column-Naimenovanie-2"]'
    },
    content: {
      title: 'Наименование',
      description:
        'Наименование позиции накладной. По двойному нажатию на строку открывается краткая информация о детали, сборочной единице, изделии или материале.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalUpComing-Main"] [data-tour-id="UpComingTable-Column-Tip-3"]'
    },
    content: {
      title: 'Тип',
      description: 'Тип оприходованной позиции.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalUpComing-Main"] [data-tour-id="UpComingTable-Column-Ei-4"]'
    },
    content: {
      title: 'ЕИ',
      description: 'Единица измерения количества в накладной.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalUpComing-Main"] [data-tour-id="UpComingTable-Column-KolVo-5"]'
    },
    content: {
      title: 'Кол-во',
      description: 'Количество позиции, принятое на склад по этой накладной.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalUpComing-Main"] [data-tour-id="UpComingTable-Column-Primechanie-6"]'
    },
    content: {
      title: 'Примечание',
      description: 'Примечание к позиции поставки, сохранённое в накладной.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalUpComing-Main"] [data-tour-id="UpComingTable-Column-Summa-7"]'
    },
    content: {
      title: 'Сумма',
      description: 'Стоимость позиции, указанная в накладной, в рублях.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalUpComing-Main"] [data-tour-id="WaybillTemplateModal-Documents"]'
    },
    content: {
      title: 'Медиа файлы',
      description:
        'Изображения, документы и другие вложения, связанные с сущностью.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalUpComing-Main"] [data-tour-id="AttachFileComponent-Preview"]'
    },
    content: {
      title: 'Предпросмотр файлов',
      description: 'Показывает файл, выбранный в таблице вложений.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalUpComing-Main"] [data-tour-id="TableDocument-Column-Element-1"]'
    },
    content: {
      title: '№',
      description: 'Порядковый номер строки в таблице.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalUpComing-Main"] [data-tour-id="TableDocument-Column-Faily-2"]'
    },
    content: {
      title: 'Файлы',
      description:
        'Названия прикреплённых документов. По названию или двойному нажатию на строку открывается карточка файла.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalUpComing-Main"] [data-tour-id="TableDocument-Column-Stolbec3-3"]'
    },
    content: {
      title: 'Выбор файлов',
      description:
        'Флажки отмечают файлы для печати или открепления. Флажок в заголовке отмечает все доступные файлы.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalUpComing-Main"] [data-tour-id="TableDocument-Button-Pechat-1"]'
    },
    content: {
      title: 'Печать',
      description: 'Открывает печать выбранных изображений и PDF.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalUpComing-Main"] [data-tour-id="TableDocument-Button-Udalit-2"]'
    },
    content: {
      title: 'В архив',
      description:
        'Убирает отмеченные файлы из списка прикреплённых документов.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalUpComing-Main"] [data-tour-id="AttachFileComponent-DragAndDrop"]'
    },
    content: {
      title: 'Загрузка файлов',
      description:
        'Прикрепляет файлы, перенесённые в область или выбранные на устройстве.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalUpComing-Main"] [data-tour-id="AttachFileComponent-Button-DobavitIzBazy-1"]'
    },
    content: {
      title: 'Добавить из базы',
      description: 'Открывает базу файлов для выбора вложений.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalUpComing-Main"] [data-tour-id="WaybillTemplateModal-Field-Pole1-1"]'
    },
    content: {
      title: 'Описание/Примечание',
      description: 'Описание накладной или служебное примечание к ней.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalUpComing-Main"] [data-tour-id="ModalUpComing-Button-Otmenit-1"]'
    },
    content: {
      title: 'Отменить',
      description:
        'Закрывает накладную без сохранения изменений примечания и вложений.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalUpComing-Main"] [data-tour-id="ModalUpComing-Button-Sohranit-2"]'
    },
    content: {
      title: 'Сохранить',
      description: 'Сохраняет изменения примечания и вложений накладной.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalUpComing-Main"] [data-tour-id="ModalUpComing-Button-Pechat-3"]'
    },
    content: {
      title: 'Печать',
      description:
        'Открывает окно печати накладной с позициями, вложениями и примечанием.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalUpComing-Main"] [data-tour-id="ModalUpComing-Excel"]'
    },
    content: {
      title: 'Экспорт в Excel',
      description: tourActionDescriptions.exportWithColumns
    }
  }
];
