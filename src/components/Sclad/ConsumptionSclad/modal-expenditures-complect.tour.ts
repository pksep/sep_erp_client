import type { TourStep } from '@/stores/onboarding';

const modalSelector = '[data-tour-id="ModalExpendituresComplect-Main"]';

/**
 * @title Расход со склада, заказ
 * @type Modal
 */
export const modalExpendituresComplectTour: TourStep[] = [
  {
    attachTo: { element: modalSelector },
    content: {
      title: 'Расход со склада, заказ',
      description:
        'В окне показан состав выбранной позиции расхода по спецификации. Сборочные единицы, детали и материалы представлены в отдельных разделах.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalExpendituresComplect-Assemblies"]`
    },
    content: {
      title: 'Сборки',
      description:
        'В разделе показаны обозначения, наименования и количество сборочных единиц по спецификации.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalExpendituresComplect-Assemblies"] [data-tour-id="ExpendituresComplectationTable-Column-Element-1"]`
    },
    content: {
      title: '№',
      description: 'Порядковый номер строки в таблице.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalExpendituresComplect-Assemblies"] [data-tour-id="ExpendituresComplectationTable-Column-Oboznachenie-2"]`
    },
    content: {
      title: 'Обозначение',
      description: 'Обозначение сборочной единицы по спецификации.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalExpendituresComplect-Assemblies"] [data-tour-id="ExpendituresComplectationTable-Column-Naimenovanie-3"]`
    },
    content: {
      title: 'Наименование',
      description: 'Наименование сборочной единицы по спецификации.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalExpendituresComplect-Assemblies"] [data-tour-id="ExpendituresComplectationTable-Column-KolVo-4"]`
    },
    content: {
      title: 'Кол-во',
      description: 'Количество сборочной единицы, указанное в спецификации.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalExpendituresComplect-Assemblies"] [data-tour-id="ExpendituresComplectationTable-Column-Stoimost-5"]`
    },
    content: {
      title: 'Стоимость',
      description: 'В этой таблице в столбце отображается 0.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalExpendituresComplect-Parts"]`
    },
    content: {
      title: 'Детали',
      description:
        'В разделе показаны обозначения, наименования и количество деталей по спецификации.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalExpendituresComplect-Parts"] [data-tour-id="ExpendituresComplectationTable-Column-Element-1"]`
    },
    content: {
      title: '№',
      description: 'Порядковый номер строки в таблице.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalExpendituresComplect-Parts"] [data-tour-id="ExpendituresComplectationTable-Column-Oboznachenie-2"]`
    },
    content: {
      title: 'Обозначение',
      description: 'Обозначение детали по спецификации.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalExpendituresComplect-Parts"] [data-tour-id="ExpendituresComplectationTable-Column-Naimenovanie-3"]`
    },
    content: {
      title: 'Наименование',
      description: 'Наименование детали по спецификации.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalExpendituresComplect-Parts"] [data-tour-id="ExpendituresComplectationTable-Column-KolVo-4"]`
    },
    content: {
      title: 'Кол-во',
      description: 'Количество детали, указанное в спецификации.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalExpendituresComplect-Parts"] [data-tour-id="ExpendituresComplectationTable-Column-Stoimost-5"]`
    },
    content: {
      title: 'Стоимость',
      description: 'В этой таблице в столбце отображается 0.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalExpendituresComplect-Materials"]`
    },
    content: {
      title: 'Материалы',
      description:
        'В разделе показаны обозначения, наименования и количество материалов по спецификации.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalExpendituresComplect-Materials"] [data-tour-id="ExpendituresComplectationTable-Column-Element-1"]`
    },
    content: {
      title: '№',
      description: 'Порядковый номер строки в таблице.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalExpendituresComplect-Materials"] [data-tour-id="ExpendituresComplectationTable-Column-Oboznachenie-2"]`
    },
    content: {
      title: 'Обозначение',
      description: 'Обозначение материала по спецификации.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalExpendituresComplect-Materials"] [data-tour-id="ExpendituresComplectationTable-Column-Naimenovanie-3"]`
    },
    content: {
      title: 'Наименование',
      description: 'Наименование материала по спецификации.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalExpendituresComplect-Materials"] [data-tour-id="ExpendituresComplectationTable-Column-KolVo-4"]`
    },
    content: {
      title: 'Кол-во',
      description: 'Количество материала, указанное в спецификации.'
    }
  },
  {
    attachTo: {
      element: `${modalSelector} [data-tour-id="ModalExpendituresComplect-Materials"] [data-tour-id="ExpendituresComplectationTable-Column-Stoimost-5"]`
    },
    content: {
      title: 'Стоимость',
      description: 'В этой таблице в столбце отображается 0.'
    }
  }
];
