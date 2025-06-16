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
      quantity: state.updateQuantity,
      entityId: state.selected.id,
      entityType: typeObject,
      userId: state.userId
    };
    state.selected.updateQuantity = data.quantity;
    emit('unmount', data);
    state.openDialog = false;
  };

  const updateQuantity = (entity: any, input: number): void => {
    if (!input) {
      return showMessage('', 'Неверно переданы параметры', 'e');
    }
    let newCount = input;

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

    state.openDialog = true;
    state.selected = entity;
    state.updateQuantity = Number(newCount);
  };
  return { updateQuantity, unmountPrompt };
};

export default revisionTable;
