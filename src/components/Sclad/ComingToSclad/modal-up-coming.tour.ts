import type { TourStep } from '@/stores/onboarding';

/**
 * @title Предстоящий приход
 * @type Modal
 */
export const modalUpComingTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="ModalUpComing-Main"]' },
    content: {
      title: 'Предстоящий приход',
      description: 'Основные элементы модального окна «Предстоящий приход».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalUpComing-Button-Otmenit-1"]' },
    content: {
      title: 'Отменить',
      description: 'Закрытие без сохранения изменений.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalUpComing-Button-Sohranit-2"]' },
    content: {
      title: 'Сохранить',
      description: 'Сохранение внесённых изменений.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalUpComing-Button-Pechat-3"]' },
    content: {
      title: 'Печать',
      description: 'Вывод списка задач на печать.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="UpComingTable-Column-Oboznachenie-1"]'
    },
    content: {
      title: 'Обозначение',
      description: '"Обозначение сущности."'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="UpComingTable-Column-Naimenovanie-2"]'
    },
    content: {
      title: 'Наименование',
      description: 'Наименование детали'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UpComingTable-Column-Tip-3"]' },
    content: {
      title: 'Тип',
      description: 'Тип документа (Медиа, КД, ЧЖ и т.д.).'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UpComingTable-Column-Ei-4"]' },
    content: {
      title: 'ЕИ',
      description: 'Единица измерения сущности.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UpComingTable-Column-KolVo-5"]' },
    content: {
      title: 'Кол-во',
      description: 'оприходованное количество сущности по конкретному приходу'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="UpComingTable-Column-Primechanie-6"]'
    },
    content: {
      title: 'Примечание',
      description: 'Дополнительное описание содержимого файла'
    }
  },
  {
    attachTo: { element: '[data-tour-id="UpComingTable-Column-Summa-7"]' },
    content: {
      title: 'Сумма',
      description: 'не реализовано'
    }
  }
];
