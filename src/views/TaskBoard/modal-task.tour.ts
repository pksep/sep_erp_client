import type { TourStep } from '@/stores/onboarding';

/**
 * @title Задача
 * @type Modal
 */
export const modalTaskTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalTask-Main"]' },
    content: {
      title: 'Задача',
      description:
        'Окно создания, просмотра и редактирования задачи. Изменения в существующей задаче сохраняются автоматически.'
    },
    options: { overlay: { padding: 0 }, scrollToStep: { enabled: false } }
  },
  {
    attachTo: { element: '[data-tour-id="TaskDetailHeader-Expand"]' },
    content: {
      title: 'Свернуть/развернуть',
      description:
        'Меняет размер окна. Если доступна панель обсуждения, истории и времени, в развёрнутом виде она располагается справа.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalTask-ParentNumber"]' },
    content: {
      title: 'Родительская задача',
      description:
        'Номер родительской задачи. По нажатию открывается её карточка.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalTask-Number"]' },
    content: {
      title: 'Номер задачи',
      description: 'Номер, по которому задачу можно найти на доске.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalTask-OpenOnBoard"]' },
    content: {
      title: 'Открыть на доске',
      description: 'Открывает доску, на которой находится задача.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalTask-Detach"]' },
    content: {
      title: 'Открепить',
      description:
        'После подтверждения открепляет подзадачу от родительской задачи. Подзадача становится самостоятельной задачей.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TaskDetailHeader-Share"]' },
    content: {
      title: 'Поделиться задачей',
      description: 'Копирует ссылку на задачу.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalTask-Archive"]' },
    content: {
      title: 'В архив',
      description: 'Переносит задачу в архив после подтверждения.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalTask-Restore"]' },
    content: {
      title: 'Вернуть из архива',
      description: 'Возвращает архивную задачу в активные задачи доски.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalTask-Title"]' },
    content: {
      title: 'Наименование задачи',
      description: 'Название, под которым задача отображается на доске.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TaskLocationPicker-Project"]' },
    content: {
      title: 'Проект',
      description:
        'Проект, к которому относится задача. При выборе проекта доступны его доски.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TaskLocationPicker-Board"]' },
    content: {
      title: 'Доска',
      description:
        'Доска, на которой находится задача. Подзадача остаётся на доске родительской задачи.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TaskLocationPicker-Column"]' },
    content: {
      title: 'Колонка',
      description: 'Колонка, в которой задача отображается на доске.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalTask-Entity"]' },
    content: {
      title: 'Сущность',
      description:
        'Объект ERP, связанный с задачей. По нажатию на наименование открывается краткая информация, а крестик открывает выбор для замены.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalTask-DueDate"]' },
    content: {
      title: 'Требуемое время готовности',
      description: 'Дата и время, к которым задача должна быть выполнена.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalTask-Parent"]' },
    content: {
      title: 'Родительская задача',
      description: 'Связывает задачу с выбранной основной задачей этой доски.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalTask-Approval"]' },
    content: {
      title: 'Утверждено в работу',
      description:
        'Отмечает, утверждена ли задача в работу. Доступны значения «Да» и «Нет».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalTask-Priority"]' },
    content: {
      title: 'Приоритет',
      description: 'Определяет срочность задачи.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalTask-Controllers"]' },
    content: {
      title: 'Контроллер',
      description:
        'Контроллеры управляют задачей и её участниками. В задаче всегда должен оставаться хотя бы один контроллер.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalTask-Responsibles"]' },
    content: {
      title: 'Ответственный',
      description: 'Ответственные за задачу могут назначать исполнителей.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalTask-Assignees"]' },
    content: {
      title: 'Исполнители',
      description: 'Сотрудники, которым поручено выполнение задачи.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalTask-Tags"]' },
    content: {
      title: 'Теги',
      description: 'Метки проекта, по которым можно отбирать задачи на доске.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalTask-TimeNorm"]' },
    content: {
      title: 'Норма времени, мин.',
      description:
        'Плановая длительность работы над задачей. Задаётся в часах и минутах и отображается в минутах.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalTask-CustomFields"]' },
    content: {
      title: 'Дополнительные атрибуты',
      description: 'Дополнительные поля задачи, настроенные для проекта.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalTask-StartDate"]' },
    content: {
      title: 'Дата начала работ',
      description: 'Дата и время запланированного начала работы над задачей.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalTask-Description"]' },
    content: {
      title: 'Описание задачи',
      description:
        'Описание задачи или служебное примечание к ней. При редактировании символ «/» в начале строки или после пробела открывает команды форматирования и вставки.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalTask-Subtasks"]' },
    content: {
      title: 'Подзадачи',
      description:
        'Список подзадач, сгруппированных по колонкам доски. По нажатию на номер или название открывается карточка подзадачи.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalTask-AddSubtask"]' },
    content: {
      title: 'Добавить подзадачу',
      description: 'Открывает форму создания подзадачи для текущей задачи.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TaskComments-View"]' },
    content: {
      title: 'Комментарии, история и время',
      description:
        'Переключает обсуждение, историю изменений и учёт времени. Данные доступны после создания задачи.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TaskComments-Discussion"]' },
    content: {
      title: 'Комментарии',
      description:
        'Здесь отображается обсуждение задачи. Комментарии поддерживают ответы, упоминания участников и вложения.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TaskComments-History"]' },
    content: {
      title: 'История',
      description: 'Показывает, кто, когда и что изменил в задаче.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="TaskComments-Time"]' },
    content: {
      title: 'Время',
      description:
        'Показывает записи о фактически затраченном времени с указанием сотрудника и длительности.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="TaskComments-Time"] [data-tour-id="TaskTime-Add"]'
    },
    content: {
      title: 'Добавить время',
      description: 'Открывает форму добавления затраченного времени по задаче.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalTask-Cancel"]' },
    content: {
      title: 'Отмена',
      description: 'Закрывает форму создания и сохраняет данные как черновик.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalTask-Create"]' },
    content: {
      title: 'Создать',
      description:
        'Создаёт задачу или подзадачу. Для создания обязательны наименование, дата начала работ и требуемое время готовности.'
    }
  }
];
