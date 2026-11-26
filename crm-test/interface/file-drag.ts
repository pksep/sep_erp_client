export type TFileDragTestTransfer = Pick<
  DataTransfer,
  | 'types'
  | 'getData'
  | 'setData'
  | 'clearData'
  | 'setDragImage'
  | 'effectAllowed'
  | 'dropEffect'
>;
