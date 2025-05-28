import { isNaN } from 'lodash';
import { showMessage } from '@/utils/';

const revisionTable = (state, emit) => {
  const unmountPrompt = (): void | false => {
    if (!state.typeObject) return false;

    const data = {
      new_kolvo: state.updateQuantity,
      id_object: state.selected.id,
      type_object: state.typeObject
    };
    state.selected = {
      update_kolvo: state.updateQuantity
    };
    emit('unmount', data);
    state.openDialog = false;
  };

  const updateQuantity = (entity: ModelRevision, input: number): void => {
    let newCount = input;
    state.openDialog = true;

    if (isNaN(newCount)) {
      newCount = 0;
      return showMessage('', 'Неверно переданы параметры', 'e');
    }

    if (newCount < entity?.in_kit) {
      return showMessage(
        '',
        'Остаток на складе не может быть меньше кол-ва в наборах',
        'e'
      );
    }

    state.selected = entity;
    state.updateQuantity = Number(newCount);
  };
  return { updateQuantity, unmountPrompt };
};

export default revisionTable;
