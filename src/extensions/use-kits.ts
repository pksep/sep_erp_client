import { moreMinusNum } from '@/utils/methods';
import { StatusKitsEnum } from '@/extensions/interface/interface';

export const statusKits = ['В работе', 'Выполняется', 'Готово'];

export function useKits() {
  const statusComplited = ({
    KOLVO_COLLECTED,
    kolvo_shipments
  }): StatusKitsEnum => {
    if (KOLVO_COLLECTED === undefined || kolvo_shipments === undefined)
      return StatusKitsEnum.work;

    if (!KOLVO_COLLECTED) return StatusKitsEnum.work; // В работе
    if (KOLVO_COLLECTED > 0) return StatusKitsEnum.processing; // Выполняется
    if (KOLVO_COLLECTED >= kolvo_shipments) return StatusKitsEnum.ready; // Готово
  };
  /**
   *
   * @param {*} param0
   * @returns Собрано/Осталось собрать/Передано/Осталось передать
   */
  const kitsVariables = ({
    KOLVO_COLLECTED,
    KOLVO_SUBMITTED,
    kolvo_shipments
  }): string => {
    const left_collected = moreMinusNum(kolvo_shipments - KOLVO_COLLECTED); // Осталось соборать
    const left_submitted = moreMinusNum(KOLVO_COLLECTED - KOLVO_SUBMITTED); // Осталось передать

    return `${KOLVO_COLLECTED} | ${left_collected} | ${KOLVO_SUBMITTED} | ${left_submitted}`;
  };
  /**
   *
   * @param {*} param0
   * @returns Надо сбрать/Сборано/Осталось собрать/Передано/Осталось передать
   */
  const kitsVariablesFull = ({
    KOLVO_COLLECTED,
    KOLVO_SUBMITTED,
    kolvo_shipments
  }): string => {
    const left_collected = moreMinusNum(kolvo_shipments - KOLVO_COLLECTED); // Осталось соборать
    // Осталось передать
    // = собранные - переданные
    const left_submitted = moreMinusNum(KOLVO_COLLECTED - KOLVO_SUBMITTED);

    return `${kolvo_shipments} | ${KOLVO_COLLECTED} | ${left_collected} | ${KOLVO_SUBMITTED} | ${left_submitted}`;
  };

  return { statusComplited, kitsVariables, kitsVariablesFull };
}
