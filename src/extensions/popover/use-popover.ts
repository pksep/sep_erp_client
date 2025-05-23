import { reactive } from 'vue';

/**
 * composable функция для управления множеством popover'ом, находящиемся в таблице
 * и требующие открытие popover при клике на внешний элемент (td)
 */
const usePopover = () => {
  const state = reactive<{
    popoverOpen: Record<string | number, boolean>;
    clickedOpenPopoverElement: HTMLElement | null;
  }>({
    popoverOpen: {},
    clickedOpenPopoverElement: null
  });

  /**
   *
   * Декоратор для добавления обработки event при открытие
   * Если существует уже открытый элемент, то проверям не тот ли на который кликнули,
   * если не тот, то закрываем все другие открытые
   * @param calle
   * @returns {void}
   */
  const openDecorator = <T extends (id: number | string) => any>(
    calle: T
  ): ((id: number | string, event?: Event) => void) => {
    return (id, event) => {
      calle(id);

      if (event && event.target) {
        const target = event.target as HTMLElement;

        if (
          state.clickedOpenPopoverElement &&
          !state.clickedOpenPopoverElement.contains(target)
        ) {
          closeAllPopovers();
        }

        state.clickedOpenPopoverElement = target;
      }
    };
  };

  /**
   * Переключаем состояние popover между false и true
   * @param {number | string} id
   * @param {Event} [event]
   */
  const togglePopover = openDecorator((id: number | string): void => {
    if (!state.popoverOpen[id]) {
      state.popoverOpen[id] = true;
      console.log('toggle', id, state.popoverOpen[id]);
      return;
    }
    console.log('toggle', id, state.popoverOpen[id]);

    state.popoverOpen[id] = !state.popoverOpen[id];
  });

  /**
   * Открытие popover
   * @param {string | number} id,
   * @param {Event} [event]
   */
  const openPopover = openDecorator((id: string | number): void => {
    state.popoverOpen[id] = true;
  });

  /**
   * Закрытие popover
   * @param {string | number} id
   * @returns {void}
   */
  const closePopover = (id: string | number): void => {
    if (!state.popoverOpen[id]) return;

    state.popoverOpen[id] = false;
  };

  /**
   * Выставляем все is-show - false
   */
  const closeAllPopovers = (): void => {
    console.log('close');

    let popovers = Object.entries(state.popoverOpen);

    popovers = popovers.map(([key]) => [key, false]);

    state.popoverOpen = Object.fromEntries(popovers);
  };

  return { state, openPopover, togglePopover, closePopover };
};

export default usePopover;
