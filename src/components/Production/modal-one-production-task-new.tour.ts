import type { TourStep } from '@/stores/onboarding';
import { StockOrderType } from '@pksep/zod-shared';

const modalSelector = '[data-tour-id="ModalOneProductionTaskNew-Main"]';
const assemblyColumnDescriptions: Record<string, string> = {
  [`${modalSelector} [data-tour-id="ProductionTaskFamilyPositionTable-Column-Izobrazhenie-4"]`]:
    'Превью сущности.',
  [`${modalSelector} [data-tour-id="ProductionTaskFamilyPositionTable-Column-Oboznachenie-5"]`]:
    'Обозначение сущности.',
  [`${modalSelector} [data-tour-id="ProductionTaskFamilyPositionTable-Column-Naimenovanie-6"]`]:
    'Наименование сущности.'
};

/**
 * @title Производственное задание №
 * @type Modal
 */
export const modalOneProductionTaskNewTour: TourStep[] = [
  {
    attachTo: { element: modalSelector },
    content: {
      title: 'Производственное задание №',
      description:
        'Карточка выбранного ПЗ. Здесь указаны срок выполнения, связанные заказы покупателя, позиции, операции и исполнители. При переходе от комплектующего строки его родителей выделены рамкой.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalOneProductionTaskNew-DueDate"]' },
    content: {
      title: 'Дата выполнения',
      description:
        'Плановая дата завершения ПЗ. Выберите новую дату в календаре и нажмите «Сохранить».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalOneProductionTaskNew-CustomerOrders"]'
    },
    content: {
      title: 'Заказы покупателя',
      description: 'Заказы покупателя, связанные с позициями открытого задания.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="CustomerOrderTable-Column-Element-1"]'
    },
    content: {
      title: '№',
      description: 'Порядковый номер строки в списке заказов покупателя.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="CustomerOrderTable-Column-VybrannyeZakazyPokupatelya-2"]'
    },
    content: {
      title: 'Выбранные заказы покупателя',
      description:
        'Номера заказов покупателя, связанных с позициями ПЗ. Нажмите на номер, чтобы открыть заказ.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="CustomerOrderTable-Column-DataPlanovoiOtgruzki-3"]'
    },
    content: {
      title: 'Дата плановой отгрузки',
      description:
        'Дата, на которую запланирована отгрузка по заказу покупателя.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalOneProductionTaskNew-Field-Pole1-1"]'
    },
    content: {
      title: 'Описание/Примечание',
      description:
        'Описание производственного задания или служебное примечание к нему.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalOneProductionTaskNew-Positions"]'
    },
    content: {
      title: 'Информация по производственному заданию',
      description:
        'Список позиций открытого ПЗ с данными о заказах, готовности, количестве и времени изготовления.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ProductionTaskFamilyPositionTable-Column-Stolbec1-1"]'
    },
    content: {
      title: 'Порядок позиций',
      description:
        'Возьмитесь за значок перемещения и перетащите строку на нужное место. Нажмите «Сохранить», чтобы применить новый порядок.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ProductionTaskFamilyPositionTable-Column-Stolbec2-2"]'
    },
    content: {
      title: 'Меню действий',
      description:
        'В меню по троеточию доступны: «Разделить ПЗ», «Список заказов» и «Удалить позицию». Для ПЗ на сборку также доступна «Комплектация». Если включено разделение операций, появляется «Разделить операцию».'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ProductionTaskFamilyPositionTable-Column-Element-3"]'
    },
    content: {
      title: '№',
      description:
        'Номер производственного задания, к которому относится позиция.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ProductionTaskFamilyPositionTable-Column-Izobrazhenie-4"]'
    },
    content: {
      title: 'Изображение',
      description: 'Превью детали.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ProductionTaskFamilyPositionTable-Column-Oboznachenie-5"]'
    },
    content: {
      title: 'Обозначение',
      description: 'Обозначение детали.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ProductionTaskFamilyPositionTable-Column-Naimenovanie-6"]'
    },
    content: {
      title: 'Наименование',
      description: 'Наименование детали.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ProductionTaskFamilyPositionTable-Column-ZakazaPokupatelya-7"]'
    },
    content: {
      title: '№ заказа покупателя',
      description:
        'Номер заказа покупателя, для которого запланирована позиция.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ProductionTaskFamilyPositionTable-Column-DataPlanovoiOtgruzki-8"]'
    },
    content: {
      title: 'Дата плановой отгрузки',
      description: 'Плановая дата отгрузки по заказу покупателя этой позиции.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ProductionTaskFamilyPositionTable-Column-Zakazano-9"]'
    },
    content: {
      title: 'Заказано',
      description:
        'Количество, заказанное на склад у производства, за вычетом уже оприходованного.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ProductionTaskFamilyPositionTable-Column-ZaplanirovanoPoPz-10"]'
    },
    content: {
      title: 'Запланировано по ПЗ',
      description:
        'Суммарное количество для этой детали, сборочной единицы или изделия по производственным заданиям.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ProductionTaskFamilyPositionTable-Column-DostupnoKPlanirovaniyuPoPz-11"]'
    },
    content: {
      title: 'Доступно к планированию по ПЗ',
      description:
        'Количество, которое ещё можно запланировать. Из «Заказано» вычитается «Запланировано по ПЗ».'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ProductionTaskFamilyPositionTable-Column-Deficit-12"]'
    },
    content: {
      title: 'Дефицит',
      description: 'Общий дефицит сущности.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ProductionTaskFamilyPositionTable-Column-VremyaIzgotovleniya1ShtChMin-13"]'
    },
    content: {
      title: 'Время изготовления 1 шт ч/мин',
      description:
        'Суммарное время всех операций технологического процесса для изготовления одной единицы.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ProductionTaskFamilyPositionTable-Column-ObscheeZakazannoeKolVo-14"]'
    },
    content: {
      title: 'Общее заказанное кол-во',
      description:
        'Итоговое количество, заказанное по производственным заданиям.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ProductionTaskFamilyPositionTable-Column-ZakazannoeKolVo-15"]'
    },
    content: {
      title: 'Заказанное кол-во',
      description:
        'Количество, назначенное открытому производственному заданию.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ProductionTaskFamilyPositionTable-Column-MozhnoDekompozirovatPz-16"]'
    },
    content: {
      title: 'Можно разделить ПЗ',
      description:
        'Количество, которое можно перенести в новое ПЗ. В исходном задании должна остаться хотя бы одна единица. Для переноса выберите «Разделить ПЗ» в меню строки.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ProductionTaskFamilyPositionTable-Column-VremyaIzgotovleniyaSvoegoChMin-17"]'
    },
    content: {
      title: 'Время изготовления СВОЕго ч/мин',
      description:
        'Суммарное время всех операций технологического процесса для количества, назначенного открытому ПЗ.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalOneProductionTaskNew-Operations"]'
    },
    content: {
      title: 'Операции',
      description:
        'Назначенные операции открытого ПЗ сгруппированы по типам. Нажмите на заголовок, чтобы свернуть или развернуть раздел.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalOneProductionTaskNew-OperationCard"]'
    },
    content: {
      title: 'Карточки операций',
      description:
        'Число в скобках показывает, сколько раз назначена операция этого типа. Нажмите на карточку, чтобы открыть производственные задания по этой операции.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalOneProductionTaskNew-Executors"]'
    },
    content: {
      title: 'Исполнители',
      description:
        'Сотрудники, которым назначены операции открытого ПЗ. Нажмите на заголовок, чтобы свернуть или развернуть раздел.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ProductionTask-Executors-thPopover"]'
    },
    content: {
      title: 'Меню действий',
      description: 'В меню по троеточию доступен пункт «Смотреть ПЗ».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProductionTask-Executors-thTabel"]' },
    content: {
      title: 'Табельный номер',
      description: 'Табельный номер сотрудника, которому назначена работа.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProductionTask-Executors-thName"]' },
    content: {
      title: 'ФИО',
      description: 'ФИО исполнителя. Нажмите, чтобы открыть ПЗ по исполнителю.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalProductionTask-Executors-thOperations"]'
    },
    content: {
      title: 'Операции исполнителя',
      description:
        'Типы операций, порученных сотруднику в этом ПЗ. Нажмите на название, чтобы открыть производственные задания по этой операции.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProductionTask-Executors-thCount"]' },
    content: {
      title: 'Кол-во позиций',
      description:
        'Количество позиций ПЗ, по которым сотруднику назначена указанная операция.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ProductionTask-Executors-thTime"]' },
    content: {
      title: 'Необходимое время на ПЗ ч/мин',
      description:
        'Плановое время работы исполнителя по указанной операции в часах и минутах. Для разделённой операции учитывается количество, назначенное этому сотруднику.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalOneProductionTaskNew-Button-Otmenit-1"]'
    },
    content: {
      title: 'Отменить',
      description:
        'Закрывает карточку. Если есть изменения, подтвердите выход в окне «Изменения не сохранены».'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalOneProductionTaskNew-Button-Sohranit-2"]'
    },
    content: {
      title: 'Сохранить',
      description:
        'Применяет изменения даты, примечания, количества и порядка позиций в этом ПЗ.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalOneProductionTaskNew-Button-Pechat-3"]'
    },
    content: {
      title: 'Печать',
      description: 'Кнопка печати в этой карточке пока недоступна.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="ModalOneProductionTaskNew-ExcelExport"]'
    },
    content: {
      title: 'Экспорт в Excel',
      description:
        'Экспортирует данные карточки в Excel. Откройте «Выбор столбцов», отметьте нужные столбцы и нажмите «Экспортировать». Файл появится в загрузках. Перед экспортом сохраните изменения.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="ModalOneProductionTaskNew-Button-DobavitPozicii-4"]'
    },
    content: {
      title: 'Добавить позиции',
      description:
        'Открывает выбор позиций для основного ПЗ. Отметьте нужные строки, укажите количество и назначьте исполнителей операций.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="ModalRight-CloseButton"]' },
    content: {
      title: 'Закрыть',
      description:
        'Закрывает карточку. Если есть несохранённые изменения, потребуется подтверждение.'
    }
  }
].map(step =>
  step.attachTo.element === modalSelector
    ? step
    : {
        ...step,
        attachTo: { element: `${modalSelector} ${step.attachTo.element}` }
      }
);

/** Возвращает подсказки карточки для выбранного типа производства. */
export const getModalOneProductionTaskNewTour = (
  workingType: StockOrderType | undefined
): TourStep[] => {
  // Для сборки заменяем описания только трёх столбцов.
  if (workingType !== StockOrderType.ass) return modalOneProductionTaskNewTour;

  return modalOneProductionTaskNewTour.map(step => {
    const description = assemblyColumnDescriptions[step.attachTo.element];

    return description
      ? { ...step, content: { ...step.content, description } }
      : step;
  });
};
