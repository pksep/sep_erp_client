import { reactive } from 'vue';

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

      calle(id);
    };
  };

  const togglePopover = openDecorator((id: number | string): void => {
    if (!state.popoverOpen[id]) {
      state.popoverOpen[id] = true;
      return;
    }

    state.popoverOpen[id] = !state.popoverOpen[id];
  });

  const openPopover = openDecorator((id: string | number): void => {
    if (!state.popoverOpen[id]) {
      state.popoverOpen[id] = true;
      return;
    }

    state.popoverOpen[id] = true;
  });

  const closePopover = (id: string | number): void => {
    if (!state.popoverOpen[id]) return;

    state.popoverOpen[id] = false;
  };

  /**
   * Выставляем все is-show - false
   */
  const closeAllPopovers = (): void => {
    let popovers = Object.entries(state.popoverOpen);

    popovers = popovers.map(([key]) => [key, false]);

    state.popoverOpen = Object.fromEntries(popovers);
  };

  return { state, openPopover, togglePopover, closePopover };
};

export default usePopover;
