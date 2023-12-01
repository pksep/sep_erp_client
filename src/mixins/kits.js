import { moreMinusNum } from "../js/methods";

export const statusKits = [
	'В работе',
	'Выполняется',
	'Готово',
];

export default {
	methods: {
		statusComplited({ KOLVO_COLLECTED, kolvo_shipments }) {
      if (KOLVO_COLLECTED === undefined || kolvo_shipments === undefined) return statusKits[0];

      if (!KOLVO_COLLECTED) return statusKits[0]; // В работе
      if (KOLVO_COLLECTED > 0) return statusKits[1]; // Выполняется
      if (KOLVO_COLLECTED >= kolvo_shipments) return statusKits[2]; // Готово
    },
    kitsVariables({ KOLVO_COLLECTED, KOLVO_SUBMITTED, kolvo_shipments }) {
      const collected = KOLVO_COLLECTED; // Собрано
      const left_collected = moreMinusNum(kolvo_shipments - KOLVO_COLLECTED); // Осталось соборать
      const submitted = KOLVO_SUBMITTED; // Передано
      const left_submitted = moreMinusNum(kolvo_shipments - KOLVO_SUBMITTED); // Осталось передать

      return `${collected} | ${left_collected} | ${submitted} | ${left_submitted}`;
    }
	}
};