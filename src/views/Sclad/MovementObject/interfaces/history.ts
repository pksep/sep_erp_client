import type {
  IMovementObjectApi,
  IMovementObjectHistory
} from '@/api/interface/movement-object.interface';

/** Состояние истории принадлежит одному экземпляру страницы. */
export interface IMovementObjectHistoryState
  extends Pick<IMovementObjectApi, 'fetchOneObjectHistory'> {
  movementObjectsHistory: IMovementObjectHistory[];
  movementObjectsHistoryCount: number;
  clearMovementObjectHistory(): void;
}
