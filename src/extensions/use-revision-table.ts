import { isNaN } from 'lodash';
import { showMessage } from '@/utils/';
import { EntityTypes } from '@sep-erp-server/zod-shared';
import { IRevisionEmits } from '@/components/Sclad/Revision/interfaces/interfaces';

const revisionTable = <State>({
  state,
  emit,
  typeObject
}: {
  state: any | State;
  emit: IRevisionEmits;
  typeObject: EntityTypes;
}) => {
  const unmountPrompt = (): void | false => {
    if (!typeObject) return false;

    const data = {
      new_kolvo: state.updateQuantity,
      id_object: state.selected.id,
      type_object: typeObject,
      id_user: state.userId
    };
    state.selected = {
      update_kolvo: state.updateQuantity
    };
    emit('unmount', data);
    state.openDialog = false;
  };

  const updateQuantity = (entity: any, input: number): void => {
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
