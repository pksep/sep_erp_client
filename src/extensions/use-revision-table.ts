import { isNaN } from 'lodash';
import { random } from 'lodash';
import { showMessage } from '@/utils/';

const revisionTable = (state, emit) => {
  const unmount_prompt = async val => {
    state.keyPromptModal = null;
    if (!val || !state.type_object) return false;

    const data = {
      new_kolvo: state.update_kolvo,
      id_object: state.selected.id,
      type_object: state.type_object
    };
    state.selected.update_kolvo = state.update_kolvo;
    emit('unmount', data);
  };

  const updateQuantity = (entity: any, input: number): void => {
        console.log('get-a-input',input)
    let newCount = input;

    if (isNaN(newCount)) {
      newCount = 0;
      return showMessage('', 'Неверно переданы параметры', 'e');
    }

    if (newCount < entity?.inKit) {
      return showMessage(
        '',
        'Остаток на складе не может быть меньше кол-ва в наборах',
        'e'
      );
    }

    state.selected = entity;
    state.updateCount = newCount;
  };
  return { updateQuantity, unmount_prompt };
};

export default revisionTable;
