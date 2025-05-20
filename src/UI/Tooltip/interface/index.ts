export interface IBaseTooltipProps {
  isTeleport?: boolean;
  translateCss?: {
    x?: string;
    y?: string;
  };
}

export interface IBaseTooltipState {
  isShow: boolean;
  isMouseEnter: boolean;
  timeout: ReturnType<typeof setTimeout> | null;
  element: HTMLElement | null;
}
