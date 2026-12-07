import type { TourStep } from '@/stores/onboarding';

/**
 * @title База инструмента и оснастки
 * @type Страница
 */
export const instrOsnastPageTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="InstrOsnastPage-Main"]' },
    content: {
      title: 'База инструмента и оснастки',
      description:
        'Настройка типов и подтипов инструмента, оснастки и мерительного инструмента.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="InstrOsnastPage-TableType-Title"]' },
    content: {
      title: 'Тип (Инструмента или оснастки)',
      description:
        'Основная группа инструмента или оснастки. Выберите тип, чтобы увидеть его подтипы в правой таблице.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="InstrOsnastPage-TableType-Search"]' },
    content: {
      title: 'Поиск по типу',
      description: 'Поиск по наименованию типа инструмента или оснастки.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="InstrOsnastPage-TableSubtype-Title"]'
    },
    content: {
      title: 'Подтип',
      description:
        'Уточняющая группа внутри типа. Если тип не выбран, в таблице доступны подтипы всех типов.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="InstrOsnastPage-TableSubtype-Search"]'
    },
    content: {
      title: 'Поиск по подтипу',
      description: 'Поиск по наименованию подтипа инструмента или оснастки.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="InstrOsnastPage-Button-SozdatTip-1"]'
    },
    content: {
      title: 'Создать тип',
      description:
        'Введите наименование, выберите «Инструмент», «Оснастка» или «Мерительный инструмент» и нажмите «Сохранить».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="InstrOsnastPage-Button-SozdatPodtip-2"]'
    },
    content: {
      title: 'Создать подтип',
      description:
        'Добавляет подтип к выбранному типу. Сначала выберите тип в левой таблице, затем введите наименование подтипа в форме и нажмите «Сохранить».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="InstrOsnastPage-Button-Redaktirovat-3"]'
    },
    content: {
      title: 'Редактировать',
      description:
        'Если выбран подтип, можно изменить его наименование. Чтобы изменить наименование или категорию типа, оставьте выбранным только тип.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="InstrOsnastPage-Button-Arhiv-4"]' },
    content: {
      title: 'Архив',
      description:
        'Переносит выбранный тип или подтип в архив после подтверждения. Вместе с типом архивируются его подтипы.'
    }
  }
];
