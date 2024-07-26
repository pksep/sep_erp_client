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
  const updateKolvo = (obj, e): void => {
    e.target.innerText = e.target.innerText.replace(/\n/g, '');
    let it = e.target.innerText;
    it = Number(it);

    if (isNaN(it) || it === '') {
      e.target.innerText = 0;
      it = 0;
      return showMessage('', 'Неверно переданы параметры', 'e');
    }

    state.selected = obj;
    state.update_kolvo = it;
    state.keyPromptModal = random(1, 999);
  };
  return { updateKolvo, unmount_prompt };
};

export default revisionTable;
