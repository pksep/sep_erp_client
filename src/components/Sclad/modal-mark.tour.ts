import type { TourStep } from '@/stores/onboarding';

/**
 * @title Отметка о выполнении
 * @type Modal
 */
export const modalMarkTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalMark-Main"]' },
    content: {
      title: 'Отметка о выполнении',
      description:
        'В карточке фиксируют выполнение производственной операции. В отметке указаны дата исполнения, исполнитель, количество и фактическое время работы.'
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
    attachTo: { element: '[data-tour-id="ModalMark-Type"]' },
    content: {
      title: 'Тип',
      description: 'Тип позиции, по которой оформляется отметка.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalMark-EntityName"]' },
    content: {
      title: 'Наименование',
      description:
        'Наименование позиции. По нажатию открывается страница редактирования в новой вкладке.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalMark-Designation"]' },
    content: {
      title: 'Обозначение',
      description:
        'Обозначение позиции. По нажатию открывается страница редактирования в новой вкладке.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalMark-MarkDate"]' },
    content: {
      title: 'Дата отметки',
      description:
        'Дата создания отметки. При создании новой отметки показывается сегодняшняя дата.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalMark-Operation"]' },
    content: {
      title: 'Операция',
      description:
        'Выделена операция, по которой ставят отметку. Рядом указаны предыдущая и следующая операции, если они есть.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalMark-Completed"]' },
    content: {
      title: 'Выполнено',
      description:
        'Сколько уже выполнено на этой операции и сколько всего нужно выполнить.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalMark-Shipped"]' },
    content: {
      title: 'Кол-во отгруженных',
      description: 'Количество, уже отгруженное по позиции.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalMark-ExecutionDate"]' },
    content: {
      title: 'Дата исполнения',
      description: 'Дата выполнения операции.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalMark-Filter-Ispolniteli-1"]' },
    content: {
      title: 'Исполнитель',
      description: 'Сотрудник, выполнивший операцию.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalMark-CompletedQuantity"]' },
    content: {
      title: 'Кол-во выполненных',
      description:
        'Количество, выполненное за эту отметку. Оно учитывается при расчёте времени на партию.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalMark-Defect"]' },
    content: {
      title: 'Брак',
      description:
        'Флажок указывает, что всё количество в отметке относится к браку.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalMark-TimeDistribution"]' },
    content: {
      title: 'Распределение времени',
      description:
        'В разделе показано расчётное и фактическое время операции на одну штуку и на всю партию.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalMark-EstimatedTimeTable"]' },
    content: {
      title: 'Расчётное время (чч:мм)',
      description:
        'Плановая длительность операции по технологическому процессу для одной штуки и указанного количества.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalMark-Column-Podgotovitelnoe-2"]'
    },
    content: {
      title: 'Подготовительное',
      description:
        'Норма времени на подготовку. На партию учитывается один раз.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalMark-Column-Vspomogatelnoe-3"]' },
    content: {
      title: 'Вспомогательное',
      description: 'Норма вспомогательных работ на штуку.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalMark-Column-Osnovnoe-4"]' },
    content: {
      title: 'Основное',
      description: 'Норма времени основной работы на штуку.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalMark-Column-ObscheeVremya-5"]' },
    content: {
      title: 'Общее время',
      description:
        'Время на партию рассчитывается по формуле «подготовительное + (вспомогательное + основное) × количество в отметке».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalMark-Column-Na1Sht-6"]' },
    content: {
      title: 'На 1 шт',
      description: 'Норма времени на выполнение операции для одной штуки.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalMark-Column-NaPartiyu-7"]' },
    content: {
      title: 'На партию',
      description: 'Норма времени на указанное в отметке количество.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalMark-ExecutionTime"]' },
    content: {
      title: 'Фактическое время выполнения (мин)',
      description:
        'Общая длительность работы над партией в минутах. Основное время пересчитывается с учётом подготовки и вспомогательных работ.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalMark-ActualTimeTable"]' },
    content: {
      title: 'Фактическое время (чч:мм)',
      description:
        'Здесь видно, как указанная длительность работы распределяется между подготовкой, вспомогательными и основными работами.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalMark-Column-Podgotovitelnoe-9"]'
    },
    content: {
      title: 'Подготовительное',
      description:
        'Время подготовки берётся из нормы операции и учитывается один раз на партию.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalMark-Column-Vspomogatelnoe-10"]'
    },
    content: {
      title: 'Вспомогательное',
      description: 'Время вспомогательных работ берётся из нормы операции.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalMark-Column-Osnovnoe-11"]' },
    content: {
      title: 'Основное',
      description:
        'Время основной работы. Рассчитывается из фактической длительности за вычетом подготовки и вспомогательных работ.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalMark-Column-ObscheeVremya-12"]' },
    content: {
      title: 'Общее время',
      description:
        'Длительность операции с учётом подготовки, вспомогательных и основных работ. Для партии показано введённое фактическое время.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalMark-Column-Na1Sht-13"]' },
    content: {
      title: 'На 1 шт',
      description: 'Длительность работ в расчёте на одну штуку.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalMark-Column-NaPartiyu-14"]' },
    content: {
      title: 'На партию',
      description: 'Длительность работ на всё количество из отметки.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalMark-Field-VvediteOpisaniePrimechanie-1"]'
    },
    content: {
      title: 'Описание/Примечание',
      description:
        'Описание отметки о выполнении или служебное примечание к ней.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalMark-Button-IstoriyaIzmenenii-1"]'
    },
    content: {
      title: 'История изменений',
      description: 'Открывает журнал изменений сохранённой отметки.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalMark-Button-Otmenit-2"]' },
    content: {
      title: 'Отменить',
      description: 'Закрывает окно без сохранения изменений.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalMark-Button-Sohranit-3"]' },
    content: {
      title: 'Сохранить',
      description:
        'Создаёт отметку с исполнителем, датой исполнения и выполненным количеством.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalMark-Button-Obnovit-4"]' },
    content: {
      title: 'Обновить',
      description: 'Сохраняет правки в существующей отметке.'
    }
  }
];
