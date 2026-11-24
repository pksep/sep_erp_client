import type { TourStep } from '@/stores/onboarding';
import { StockOrderType } from '@pksep/zod-shared';

/**
 * @title Создание производственного задания
 * @type Страница
 */
export const createProductionTaskTour: TourStep[] = [
  {
    attachTo: { element: '[data-tour-id="CreateProductionTask-Main"]' },
    content: {
      title: 'Создание производственного задания',
      description:
        'Выберите позиции для металлообработки, задайте количество и назначьте исполнителей операций.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CreateProductionTask-DateRange"]' },
    content: {
      title: 'Фильтр по требуемому времени готовности',
      description:
        'Фильтрует позиции металлообработки по требуемому времени готовности в выбранном диапазоне.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="CreateProductionTask-OperationTypeFilter"]'
    },
    content: {
      title: 'Фильтр по типу операции',
      description: 'Фильтрует по выбранному типу технологической операции.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="CreateProductionTask-AssemblyReadinessFilter"]'
    },
    content: {
      title: 'Фильтр по готовности к сборке',
      description: 'Фильтрует по степени готовности к сборке.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="CreateProductionTask-ComplectationReadinessFilter"]'
    },
    content: {
      title: 'Фильтр по готовности к комплектации',
      description:
        'Фильтрует по готовности к комплектации. В скобках указано количество готовых сборок.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CreateProductionTask-OrderFilter"]' },
    content: {
      title: 'Фильтр по заказу',
      description:
        'Фильтрует по <a href="https://pksep.github.io/erp_docs/guide/decisions/010-production-task-filters.html#%D1%84%D0%B8%D0%BB%D1%8C%D1%82%D1%80-3-%D1%84%D0%B8%D0%BB%D1%8C%D1%82%D1%80%D0%B0%D1%86%D0%B8%D1%8F-%D0%BF%D0%BE-%D0%B7%D0%B0%D0%BA%D0%B0%D0%B7%D0%B0%D0%BC-%D1%81%D0%BA%D0%BB%D0%B0%D0%B4%D0%B0-isfilteringbystockorder" target="_blank" rel="noopener noreferrer">заказам склада и покупателей</a> из задач на отгрузку.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CreateProductionTask-ParentFilter"]' },
    content: {
      title: 'Фильтр по родителям',
      description:
        'Фильтрует по <a href="https://pksep.github.io/erp_docs/guide/decisions/010-production-task-filters.html#%D1%84%D0%B8%D0%BB%D1%8C%D1%82%D1%80-2-%D1%84%D0%B8%D0%BB%D1%8C%D1%82%D1%80%D0%B0%D1%86%D0%B8%D1%8F-%D0%BF%D0%BE-%D1%80%D0%BE%D0%B4%D0%B8%D1%82%D0%B5%D0%BB%D1%8C%D1%81%D0%BA%D0%B8%D0%BC-%D1%8D%D0%BB%D0%B5%D0%BC%D0%B5%D0%BD%D1%82%D0%B0%D0%BC-dto-byparents" target="_blank" rel="noopener noreferrer">родительским изделиям, сборкам или деталям</a> и показывает дочерние ПЗ на их комплектующие.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="CreateProductionTask-ProductionFilter"]'
    },
    content: {
      title: 'Фильтр по производственным заданиям',
      description: 'Фильтрует по выбранным производственным заданиям.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="CreateProductionTask-PositionViewSwitch"]'
    },
    content: {
      title: 'Фильтр по дефициту',
      description: 'Фильтрует по дефициту и обновляет список доступных позиций.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="CommonTable-Filter-PoiskPoOboznacheniyuINaimenovaniyu-1"]'
    },
    content: {
      title: 'Поиск',
      description: 'Поиск по обозначению и наименованию.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CommonTable-Column-Stolbec1-1"]' },
    content: {
      title: 'Порядок позиций',
      description:
        'Перетащите строку, чтобы изменить порядок выбранных позиций.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CommonTable-Column-Stolbec2-2"]' },
    content: {
      title: 'Выбор позиций',
      description:
        'Отметьте позиции для добавления в ПЗ. На втором этапе здесь можно удалить выбранные позиции.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CommonTable-Column-Stolbec3-3"]' },
    content: {
      title: 'Меню действий',
      description:
        'В меню по троеточию доступны «Список заказов», «Документы» и «Примечание».'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CommonTable-Column-Element-4"]' },
    content: {
      title: '№',
      description: 'Порядковый номер в списке.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="CommonTable-Column-NomerPzSborki-5"]'
    },
    content: {
      title: 'Номер ПЗ сборки',
      description: 'Номер связанного производственного задания сборки.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CommonTable-Column-Izobrazhenie-6"]' },
    content: {
      title: 'Изображение',
      description: 'Превью детали.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CommonTable-Column-Tip-7"]' },
    content: {
      title: 'Тип',
      description: 'Тип позиции: сборочная единица или изделие.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CommonTable-Column-Oboznachenie-8"]' },
    content: {
      title: 'Обозначение',
      description: 'Обозначение детали.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CommonTable-Column-Naimenovanie-9"]' },
    content: {
      title: 'Наименование',
      description: 'Наименование детали.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="CommonTable-Column-ZakazaPokupatelya-10"]'
    },
    content: {
      title: '№ Заказа покупателя',
      description:
        'Номер заказа покупателя. Формат: «№ ГГ-НННН /Р от ДД.ММ.ГГГГ», где ГГ — год, НННН — порядковый номер, Р — ревизия. Например: «№ 26-4397 /0 от 22.01.2026».'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="CommonTable-Column-TrebuemoeVremyaGotovnosti-11"]'
    },
    content: {
      title: 'Требуемое время готовности',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/backward-planning/required-readiness-date-detal-operation.html#%D1%82%D1%80%D0%B5%D0%B1%D1%83%D0%B5%D0%BC%D0%BE%D0%B5-%D0%B2%D1%80%D0%B5%D0%BC%D1%8F-%D0%B3%D0%BE%D1%82%D0%BE%D0%B2%D0%BD%D0%BE%D1%81%D1%82%D0%B8-%D0%BF%D0%BE-%D0%BE%D0%BF%D0%B5%D1%80%D0%B0%D1%86%D0%B8%D0%B8-%D0%B4%D0%BB%D1%8F-%D0%B4%D0%B5%D1%82%D0%B0%D0%BB%D0%B8" target="_blank" rel="noopener noreferrer">Требуемое время</a> готовности по операции показывает, к какому моменту конкретная операция детали должна быть завершена, чтобы вся деталь успела к своему требуемому времени готовности.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="CommonTable-Column-ZakazanoNaSklade-12"]'
    },
    content: {
      title: 'Заказано на складе',
      description:
        'Заказанное <a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#zakazano-na-proizvodstve" target="_blank" rel="noopener noreferrer">количество</a> на склад у производства.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="CommonTable-Column-ZaplanirovanoPoPz-13"]'
    },
    content: {
      title: 'Запланировано по ПЗ',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#zakazano-po-pz" target="_blank" rel="noopener noreferrer">Количество</a>, заказанное по производственным заданиям.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="CommonTable-Column-DostupnoKPlanirovaniyuPoPz-14"]'
    },
    content: {
      title: 'Доступно к планированию по ПЗ',
      description:
        'Максимальное количество позиции, которое можно запланировать в ПЗ.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CommonTable-Column-Deficit-15"]' },
    content: {
      title: 'Дефицит',
      description: 'Общий дефицит по позиции.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CommonTable-Column-DeficitPoZo-16"]' },
    content: {
      title: 'Дефицит по ЗО',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#defitsit-po-zo" target="_blank" rel="noopener noreferrer">Дефицит</a> по заказам покупателей.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CommonTable-Column-DeficitPoPz-17"]' },
    content: {
      title: 'Дефицит по ПЗ',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#defitsit-po-pz" target="_blank" rel="noopener noreferrer">Дефицит</a> по производственному заданию сборки.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="CommonTable-Column-ObschiiDeficitPoPz-18"]'
    },
    content: {
      title: 'Общий дефицит по ПЗ',
      description:
        '<a href="https://pksep.github.io/erp_docs/guide/formulas/0001-formulas.html#obshchiy-defitsit-po-pz" target="_blank" rel="noopener noreferrer">Отрицательная часть</a> разницы между свободным количеством детали и суммой потребностей по всем таким позициям.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="CommonTable-Column-VremyaIzgotovleniya1ShtChMin-19"]'
    },
    content: {
      title: 'Время изготовления 1 шт ч/мин',
      description:
        'Суммарное время изготовления одной единицы по всем операциям технологического процесса.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="CommonTable-Column-PotrebnostPoZo-20"]'
    },
    content: {
      title: 'Потребность по ЗО',
      description: 'Общая потребность в позиции по заказам на складе.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="CommonTable-Column-SvobodnoeKolVo-21"]'
    },
    content: {
      title: 'Свободное кол-во',
      description: '"Кол-во на складе" - "в наборах"'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CommonTable-Column-SvoeKolVo-22"]' },
    content: {
      title: 'СВОЕ кол-во',
      description:
        'Введите количество для нового ПЗ. Значение ограничено доступным к планированию количеством.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="CommonTable-Column-VremyaIzgotovleniyaSvoeChMin-23"]'
    },
    content: {
      title: 'Время изготовления СВОЕ ч/мин',
      description:
        'Расчётное время изготовления введённого количества по операциям технологического процесса.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CreateProductionTask-AddPositions"]' },
    content: {
      title: 'Добавить позиции',
      description:
        'Переносит отмеченные строки в выбранные позиции и открывает следующий этап.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="CreateProductionTask-SelectedPositions"]'
    },
    content: {
      title: 'Выбранные позиции и количество',
      description:
        'Проверьте состав ПЗ, задайте своё количество для каждой позиции и при необходимости удалите лишние строки.'
    }
  },
  {
    attachTo: {
      element:
        '[data-tour-id="CreateProductionTask-Button-SformirovatOperacii-1"]'
    },
    content: {
      title: 'Сформировать операции',
      description:
        'Формирует операции для выбранных позиций с количеством больше нуля и открывает этап назначений.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CreateProductionTask-Operations"]' },
    content: {
      title: 'Операции',
      description:
        'Открывает карточку операции, чтобы назначить исполнителя и оборудование для металлообработки.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="CreateProductionTask-DueDate"]' },
    content: {
      title: 'Дата выполнения ПЗ',
      description: 'Укажите плановую дату выполнения производственного задания.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="CreateProductionTask-Field-VvediteOpisanie-1"]'
    },
    content: {
      title: 'Описание и примечание',
      description:
        'Описание производственного задания или служебное примечание к нему.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="CreateProductionTask-Button-SohranitPz-2"]'
    },
    content: {
      title: 'Сохранить ПЗ',
      description:
        'Сохраняет задание после назначения исполнителей всем операциям.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="CreateProductionTask-Button-Otmenit-3"]'
    },
    content: {
      title: 'Отменить',
      description: 'Возвращает к выбранным позициям в модальном режиме.'
    }
  },
  {
    attachTo: {
      element: '[data-tour-id="CreateProductionTask-Button-DekompozirovatPz-4"]'
    },
    content: {
      title: 'Завершить',
      description:
        'В модальном режиме сохраняет добавленные позиции или передаёт результат разделения ПЗ.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="PageSteps-Button-Deistvie1-1"]' },
    content: {
      title: 'Предыдущий этап',
      description:
        'Возвращает к предыдущему этапу мастера, если переход доступен.'
    }
  },
  {
    attachTo: { element: '[data-tour-id="PageSteps-Button-Deistvie2-2"]' },
    content: {
      title: 'Следующий этап',
      description:
        'Переходит к следующему этапу после выбора необходимых данных.'
    }
  }
];

/** Возвращает описания первого шага и календаря для выбранного вида ПЗ. */
export const getCreateProductionTaskTour = (
  workingType: StockOrderType
): TourStep[] => {
  // Металлообработка использует описания основного массива тура.
  if (workingType !== StockOrderType.ass) return createProductionTaskTour;

  // Общие столбцы показывают изделия и сборки вместо деталей.
  const assemblyColumnDescriptions: Record<string, string> = {
    '[data-tour-id="CommonTable-Column-Izobrazhenie-6"]':
      'Изображение позиции.',
    '[data-tour-id="CommonTable-Column-Oboznachenie-8"]':
      'Обозначение позиции.',
    '[data-tour-id="CommonTable-Column-Naimenovanie-9"]':
      'Наименование позиции.'
  };

  // Оставляем общий порядок тура и заменяем только тексты режимных шагов.
  return createProductionTaskTour.map(step => {
    const assemblyDescription =
      assemblyColumnDescriptions[step.attachTo.element];

    if (assemblyDescription) {
      return {
        ...step,
        content: { ...step.content, description: assemblyDescription }
      };
    }

    if (
      step.attachTo.element === '[data-tour-id="CreateProductionTask-Main"]'
    ) {
      return {
        ...step,
        content: {
          ...step.content,
          description:
            'Выберите позиции для сборки, задайте количество и назначьте исполнителей операций.'
        }
      };
    }

    if (
      step.attachTo.element ===
      '[data-tour-id="CreateProductionTask-DateRange"]'
    ) {
      return {
        ...step,
        content: {
          title: 'Фильтр по дате плановой отгрузки',
          description:
            'Фильтрует позиции сборки по дате плановой отгрузки связанного заказа в выбранном диапазоне.'
        }
      };
    }

    if (
      step.attachTo.element ===
      '[data-tour-id="CreateProductionTask-Operations"]'
    ) {
      return {
        ...step,
        content: {
          ...step.content,
          description:
            'Открывает карточку операции, чтобы назначить исполнителя для сборки.'
        }
      };
    }

    return step;
  });
};
