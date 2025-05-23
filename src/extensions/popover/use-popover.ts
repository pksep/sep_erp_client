import { reactive } from 'vue';

const usePopover = () => {
  const state = reactive<{
    popoverOpen: Record<string | number, boolean>;
  }>({
    popoverOpen: {}
  });

  const togglePopover = (id: number | string): void => {
    if (!state.popoverOpen[id]) {
      state.popoverOpen[id] = true;
      return;
    }

    state.popoverOpen[id] = !state.popoverOpen[id];
  };

  const openPopover = (id: string | number): void => {
    if (!state.popoverOpen[id]) {
      state.popoverOpen[id] = true;
      return;
    }

    state.popoverOpen[id] = true;
  };

  const closePopover = (id: string | number): void => {
    if (!state.popoverOpen[id]) return;

    state.popoverOpen[id] = false;
  };

  return { state, openPopover, togglePopover, closePopover };
};

export default usePopover;
