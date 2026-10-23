import type { EChartsOption } from 'echarts';

export interface WidgetLayoutItem {
  x: number;
  y: number;
  w: number;
  h: number;
  i: string;
}

export interface WidgetPosition {
  x: number;
  y: number;
}

export interface WidgetMinimumSize {
  w: number;
  h: number;
}

export interface WidgetGridProps {
  layout: WidgetLayoutItem[];
  minimumSize?: (id: string) => WidgetMinimumSize;
}

export interface DashboardChartProps {
  option: EChartsOption;
}

export interface DashboardWidget {
  id: string;
  label: string;
  w: number;
  h: number;
  minW?: number;
  minH?: number;
}

export interface WidgetDashboardProps {
  widgets: DashboardWidget[];
  layout: WidgetLayoutItem[];
}
