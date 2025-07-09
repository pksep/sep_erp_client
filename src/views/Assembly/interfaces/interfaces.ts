export interface AssembleTableBodyItem {
  id?: number;
  cbedId?: number;
  discontinued?: boolean;
  image: string;
  type?: string;
  designation: string;
  description?: string;
  name?: string;
  ordered?: number;
  dateByUrgency: string;
  datePlanOrdered: string;
  operations: number;
  completionPercent: number;
  collected?: number;
  completionToBuild: string;
  timeComplete?: number;
}

export type TableHeaderItems = Array<{
  label: string;
  labelTooltip?: string;
}>;
