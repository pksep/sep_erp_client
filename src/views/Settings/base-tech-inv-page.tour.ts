import type { TourStep } from '@/stores/onboarding';

/**
 * @title База непроизводственной техники и инвентаря
 * @type Страница
 */
export const baseTechInvPageTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="BaseTechInvPage-Main"]' },
    content: {
      title: 'База непроизводственной техники и инвентаря',
      description:
        'Настройка типов и подтипов непроизводственной техники и инвентаря.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseTechInvPage-TableType-Title"]' },
    content: {
      title: 'Тип',
      description:
        'Основная категория техники и инвентаря, например офисная техника или мебель. Выбор типа показывает его подтипы в правой таблице.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseTechInvPage-TableType-Search"]' },
    content: {
      title: 'Поиск по типу',
      description: 'Поиск по наименованию типа техники или инвентаря.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="BaseTechInvPage-TableSubtype-Title"]'
    },
    content: {
      title: 'Подтип',
      description:
        'Уточняющая группа внутри типа, например мониторы для офисной техники. Если тип не выбран, в таблице доступны подтипы всех типов.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="BaseTechInvPage-TableSubtype-Search"]'
    },
    content: {
      title: 'Поиск по подтипу',
      description: 'Поиск по наименованию подтипа техники или инвентаря.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="BaseTechInvPage-Button-SozdatTip-1"]'
    },
    content: {
      title: 'Создать тип',
      description: 'Открывает форму создания типа с полем наименования.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="BaseTechInvPage-Button-SozdatPodtip-2"]'
    },
    content: {
      title: 'Создать подтип',
      description:
        'Открывает форму создания подтипа техники или инвентаря для типа, выбранного в левой таблице.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="BaseTechInvPage-Button-Redaktirovat-3"]'
    },
    content: {
      title: 'Редактировать',
      description:
        'Открывает форму изменения наименования выбранного подтипа. При выборе только типа открывается его наименование.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="BaseTechInvPage-Button-Arhiv-4"]' },
    content: {
      title: 'Архив',
      description:
        'Переносит выбранный тип или подтип в архив после подтверждения. Вместе с типом архивируются его подтипы.'
    }
  }
];
