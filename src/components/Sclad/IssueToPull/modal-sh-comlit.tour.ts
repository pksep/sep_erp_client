import type { TourStep } from '@/stores/onboarding';

/**
 * @title Отгрузка/комплектация
 * @type Modal
 */
export const modalShComlitTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalShComlit-Main"]' },
    content: {
      title: 'Отгрузка',
      description:
        'В этом окне оформляют полную или частичную отгрузку покупателю. Проверьте данные заказа, укажите фактическую дату, сотрудников и перевозчика, уточните количество по каждой позиции и при необходимости приложите документы.'
    },
    options: {
      popper: {
        placement: 'bottom-start',
        modifiers: [
          {
            name: 'preventOverflow',
            options: { altAxis: true, padding: 16, tether: false }
          }
        ]
      }
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalShComlit-OrderNumber"]' },
    content: {
      title: '№ заказа',
      description: 'Номер заказа покупателя, для которого открыта форма.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalShComlit-OrderArticle"]' },
    content: {
      title: 'Артикул',
      description: 'Артикул изделия, указанного в заказе.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalShComlit-OrderDate"]' },
    content: {
      title: 'Дата заказа',
      description: 'Дата оформления заказа покупателя.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalShComlit-PlannedDate"]' },
    content: {
      title: 'Дата плановой отгрузки',
      description: 'Запланированная дата отгрузки заказа покупателю.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalShComlit-Executor"]' },
    content: {
      title: 'Исполняющий',
      description: 'Выберите сотрудника, который оформляет отгрузку.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalShComlit-Responsible"]' },
    content: {
      title: 'Ответственный',
      description: 'Выберите сотрудника, который отвечает за отгрузку.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalShComlit-ActualDate"]' },
    content: {
      title: 'Дата фактической отгрузки',
      description:
        'Укажите дату, когда товар отгружен покупателю. При открытии формы подставляется сегодняшняя дата.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalShComlit-Carrier"]' },
    content: {
      title: 'Транспортная компания',
      description:
        'Перевозчик, выбранный для этой отгрузки. Нажмите на название, чтобы открыть карточку компании.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalShComlit-SelectCarrier"]' },
    content: {
      title: 'Выбрать транспортную компанию',
      description:
        'Открывает список компаний, чтобы указать перевозчика для отгрузки.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalShComlit-Complectation"]' },
    content: {
      title: 'Комплектация',
      description:
        'Проверьте позиции и укажите количество для текущей отгрузки. Двойной щелчок по строке открывает комплект позиции.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalShComlit-Column-Number"]' },
    content: {
      title: '№',
      description: 'Порядковый номер позиции в таблице.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalShComlit-Column-ProductName"]' },
    content: {
      title: 'Наименование изделия',
      description:
        'Наименование изделия в позиции заказа. Нажмите на него, чтобы открыть карточку изделия.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalShComlit-Column-Demand"]' },
    content: {
      title: 'Потребность по заказам покупателя',
      description:
        'Общее количество изделий, заказанное покупателем по этой позиции, включая уже отгруженное.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalShComlit-Column-Shipped"]' },
    content: {
      title: 'Отгруженное кол-во',
      description: 'Количество изделий, уже отгруженное по этой позиции.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalShComlit-Column-ToShip"]' },
    content: {
      title: 'Кол-во к отгрузке',
      description:
        'Количество для текущей отгрузки. Укажите его в пределах свободного количества и остатка по заказу.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalShComlit-Column-FreeQuantity"]' },
    content: {
      title: 'Свободное кол-во',
      description:
        'Количество изделий, доступное для этой позиции с учётом резерва по другим заказам.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalShComlit-Column-ReadyToShipQuantity"]'
    },
    content: {
      title: 'Кол-во готовое к отгрузке',
      description:
        'Количество изделий, отмеченное как готовое к отгрузке по этой позиции.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalShComlit-Column-Basis"]' },
    content: {
      title: 'Основание',
      description:
        'Документ, на основании которого оформлена позиция. Нажмите на название, чтобы открыть прикреплённый файл.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalShComlit-Column-Buyer"]' },
    content: {
      title: 'Покупатель',
      description:
        'Компания, для которой оформлен заказ. Нажмите на наименование, чтобы открыть её карточку.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalShComlit-Column-Readiness"]' },
    content: {
      title: 'Потребность к отгрузке',
      description: 'Процент готовности позиции к комплектации.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalShComlit-Column-Article"]' },
    content: {
      title: 'Артикул',
      description: 'Артикул изделия в позиции заказа.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalShComlit-Column-PlannedDate"]' },
    content: {
      title: 'Дата плановой отгрузки',
      description: 'Дата, на которую запланирована отгрузка этой позиции.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalShComlit-Column-Assembler"]' },
    content: {
      title: 'ФИО сборщика',
      description:
        'Сборщик по позиции. Нажмите «Выбрать», чтобы назначить сотрудника, или сбросьте текущий выбор.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalShComlit-Column-Inspector"]' },
    content: {
      title: 'ФИО контроль',
      description:
        'Сотрудник, который проверяет изделие. Нажмите «Выбрать», чтобы назначить его, или сбросьте текущий выбор.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalShComlit-MediaFiles"]' },
    content: {
      title: 'Медиа файлы',
      description:
        'Изображения, документы и другие вложения, связанные с сущностью.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShComlit-MediaFiles"] [data-tour-id="AttachFileComponent-Preview"]'
    },
    content: {
      title: 'Предпросмотр вложений',
      description:
        'Показывает выбранное вложение. Используйте стрелки, чтобы переключаться между файлами.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShComlit-MediaFiles"] [data-tour-id="TableDocument-Column-Element-1"]'
    },
    content: {
      title: '№ файла',
      description: 'Порядковый номер вложения в списке.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShComlit-MediaFiles"] [data-tour-id="TableDocument-Column-Faily-2"]'
    },
    content: {
      title: 'Файлы',
      description: 'Нажмите на имя файла, чтобы открыть его.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShComlit-MediaFiles"] [data-tour-id="TableDocument-Column-Stolbec3-3"]'
    },
    content: {
      title: 'Выбор вложений',
      description:
        'Отметьте файлы для печати или исключения из списка вложений.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShComlit-MediaFiles"] [data-tour-id="TableDocument-Button-Pechat-1"]'
    },
    content: {
      title: 'Печать вложений',
      description: 'Печатает отмеченные изображения и PDF-файлы.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShComlit-MediaFiles"] [data-tour-id="TableDocument-Button-Udalit-2"]'
    },
    content: {
      title: 'В архив',
      description: 'Исключает отмеченные файлы из списка вложений отгрузки.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShComlit-MediaFiles"] [data-tour-id="AttachFileComponent-DragAndDrop"]'
    },
    content: {
      title: 'Загрузка файлов',
      description:
        'Нажмите на область загрузки или перетащите в неё файлы с компьютера, чтобы приложить их к отгрузке.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalShComlit-MediaFiles"] [data-tour-id="AttachFileComponent-Button-DobavitIzBazy-1"]'
    },
    content: {
      title: 'Добавить из базы',
      description:
        'Открывает базу файлов, чтобы приложить к отгрузке уже загруженные документы.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalShComlit-Note"]' },
    content: {
      title: 'Описание/Примечание',
      description:
        'Описание отгрузки или служебное примечание к ней. Можно ввести до 250 символов.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalShComlit-Cancel"]' },
    content: {
      title: 'Отменить',
      description: 'Закрывает окно без оформления отгрузки.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalShComlit-Ship"]' },
    content: {
      title: 'Отгрузить',
      description:
        'Оформляет отгрузку в указанных количествах. Кнопка доступна, когда хотя бы в одной позиции есть количество к отгрузке. При частичной отгрузке остаток сохраняется в заказе.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalShComlit-Print"]' },
    content: {
      title: 'Печать',
      description:
        'Откройте «Выбор столбцов», отметьте нужные столбцы и нажмите «Печать». Печать доступна для исходных позиций заказа, пока в таблице нет несохранённых изменений.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalShComlit-Excel"]' },
    content: {
      title: 'Экспорт в Excel',
      description:
        'Экспортирует исходные позиции заказа в Excel. Откройте «Выбор столбцов», отметьте нужные столбцы и нажмите «Экспортировать». Файл появится в загрузках. При несохранённых изменениях в таблице экспорт недоступен.'
    }
  }
];
