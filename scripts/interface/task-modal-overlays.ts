export interface ITaskOverlayTestControls {
  wrapperRef: unknown;
  optionsRef: unknown;
  optionsTarget: HTMLElement | string;
  usesFixedOptions: boolean;
  overlayStyle: { top: string; left: string };
  state: {
    isOpened: boolean;
    isSummaryOpened: boolean;
    search: string;
    overlayTop: number;
    overlayLeft: number;
  };
  filteredUsers: { key: string }[];
  handleOpenChange: (open: boolean) => void;
  toggleTaskCardFilter: () => void;
  handleTaskCardClick: (event: Event) => void;
  showSummary: () => void;
  toggleUser: (userId: string) => void;
}

export interface ITaskOverlayTestBounds {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface ITaskOverlayTestLayout {
  dialog?: boolean;
  fixed?: boolean;
  card?: boolean;
  readOnly?: boolean;
  width?: number;
  height?: number;
  originX?: number;
  originY?: number;
  scale?: number;
  anchor?: ITaskOverlayTestBounds;
}
