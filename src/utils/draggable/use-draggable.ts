import {
  IDraggableAddedEvenet,
  IDraggableChangeEvent,
  IDraggableMovedEvenet,
  IDraggableRemovedEvenet
} from '@/utils/draggable/interface';

const useDraggable = () => {
  const decoratorMoved = <T>(fn: (event: IDraggableMovedEvenet<T>) => void) => {
    return (evt: IDraggableChangeEvent<T>) => {
      if (evt.moved) {
        fn(evt.moved);
      }
    };
  };

  const decoratorAdded = <T>(fn: (event: IDraggableAddedEvenet<T>) => void) => {
    return (evt: IDraggableChangeEvent<T>) => {
      if (evt.added) {
        fn(evt.added);
      }
    };
  };

  const decoratorRemoved = <T>(
    fn: (event: IDraggableRemovedEvenet<T>) => void
  ) => {
    return (evt: IDraggableChangeEvent<T>) => {
      if (evt.removed) {
        fn(evt.removed);
      }
    };
  };

  return {
    decoratorMoved,
    decoratorAdded,
    decoratorRemoved
  };
};

export default useDraggable;
