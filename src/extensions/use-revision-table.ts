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

  const updateKolvo = (entity: any, e: any): void => {
    e.target.innerText = e.target.innerText.replace(/\n/g, '');
    let newCount = Number(e.target.innerText);

    if (isNaN(newCount)) {
      e.target.innerText = 0;
      newCount = 0;
      return showMessage('', 'Неверно переданы параметры', 'e');
    }
    console.error(newCount, entity);
    if (newCount < entity?.in_kit) {
      return showMessage(
        '',
        'Остаток на складе не может быть меньше кол-ва в наборах',
        'e'
      );
    }

    state.selected = entity;
    state.update_kolvo = newCount;
    state.keyPromptModal = random(1, 999);
  };
  return { updateKolvo, unmount_prompt };
};

export default revisionTable;
