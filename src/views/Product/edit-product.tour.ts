import type { TourStep } from '@/stores/onboarding';

/**
 * @title Редактирование изделия
 * @type Страница
 */
export const editProductTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="EditProduct-Main"]' },
    content: {
      title: 'Редактирование изделия',
      description:
        'Страница для изменения основных данных изделия, спецификации, характеристик, параметров, описания и файлов.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Creator-Information"]' },
    content: {
      title: 'Основная информация',
      description:
        'Блок с идентификационными полями изделия, служебными признаками и ответственным сотрудником.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Creator-Information-ArticleInput"]' },
    content: {
      title: 'Артикул',
      description:
        'Уникальное обозначение изделия, предназначенное для использования внешним покупателем.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Creator-Information-Designation"]' },
    content: {
      title: 'Обозначение',
      description: 'Обозначение изделия.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Creator-Name"]' },
    content: {
      title: 'Наименование',
      description: 'Наименование изделия.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Creator-Information-Buttons"]' },
    content: {
      title: 'Действия с изделием',
      description:
        'Кнопки для открытия технологического процесса, себестоимости, истории изменений и публикации изделия.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Creator-Buttons-AttentionCustom"]' },
    content: {
      title: 'Кастомное изделие',
      description:
        'Признак изделия, которое изготавливается под конкретные требования заказчика.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Creator-Attention"]' },
    content: {
      title: 'Выделить в поиске',
      description:
        'Признак, который визуально выделяет изделие в списках и поисковых результатах.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Creator-discontinued"]' },
    content: {
      title: 'Снято с производства',
      description:
        'Признак изделия, которое больше не используется в производстве.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Creator-SelectFilter-Responsible"]' },
    content: {
      title: 'Ответственный',
      description: 'Сотрудник, ответственный за ведение данных изделия.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Creator-Specification"]' },
    content: {
      title: 'Спецификация',
      description:
        'Состав изделия: сборочные единицы, детали, покупные детали и материалы, необходимые для изготовления.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="Specification-Button-PolnayaSpecifikaciya-1"]'
    },
    content: {
      title: 'Полная спецификация',
      description: 'Открывает полный состав изделия.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Specification-Button-Dobavit-2"]' },
    content: {
      title: 'Добавить',
      description:
        'Открывает выбор типа сущности для добавления в спецификацию.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableSpecification-Column-Element-1"]'
    },
    content: {
      title: 'Номер',
      description: 'Номер строки или группы в таблице спецификации.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableSpecification-Column-Oboznachenie-2"]'
    },
    content: {
      title: 'Обозначение',
      description: 'Обозначение сущности в спецификации.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="TableSpecification-Column-Naimenovanie-3"]'
    },
    content: {
      title: 'Наименование',
      description: 'Наименование сущности в спецификации.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TableSpecification-Column-Ei-4"]' },
    content: {
      title: 'ЕИ',
      description: 'Единица измерения'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TableSpecification-Column-KolVo-5"]' },
    content: {
      title: 'Количество',
      description:
        'Количество сущностей, необходимое для изготовления одной единицы.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Creator-Characteristic"]' },
    content: {
      title: 'Характеристики',
      description: 'Блок для редактирования характеристик изделия.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Creator-Detail-Characteristics"]' },
    content: {
      title: 'Параметры',
      description: 'Расчетные параметры изделия.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Creator-Editor-Description"]' },
    content: {
      title: 'Описание / Примечание',
      description: 'Описание изделия или служебное примечание к нему.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="Creator-Specification-Media"]' },
    content: {
      title: 'Медиа файлы',
      description:
        'Изображения, документы и другие вложения, связанные с сущностью.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="AttachFileComponent-DragAndDrop"]' },
    content: {
      title: 'Загрузка файлов',
      description: 'Добавляет файл с компьютера к сущности.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="AttachFileComponent-Button-DobavitIzBazy-1"]'
    },
    content: {
      title: 'Добавить из базы',
      description: 'Открывает базу файлов для привязки документов.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ButtonSaveAndCancel-Button-Otmenit-1"]'
    },
    content: {
      title: 'Отменить',
      description: 'Отменяет изменения и возвращает к базе продукции.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ButtonSaveAndCancel-Button-Sohranit-2"]'
    },
    content: {
      title: 'Сохранить',
      description: 'Сохраняет изменения в карточке изделия.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ButtonSaveAndCancel-Button-Arhiv-6"]'
    },
    content: {
      title: 'Архив',
      description: 'Перемещает изделие в архив после подтверждения действия.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ButtonSaveAndCancel-Button-SozdatKopirovaniem-7"]'
    },
    content: {
      title: 'Создать копированием',
      description: 'Создает новую карточку изделия на основе текущих данных.'
    }
  }
];
