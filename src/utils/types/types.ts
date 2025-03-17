export type IHandleScroll = {
  event: any;
  fetchFunction: () => Promise<void>;
  filesCount: number;
  allFilesLength: number;
  state: any;
  scrollElement: string;
  el: any;
};

export type OptionsObject = {
  key: string;
  value: string;
};

export interface IDataTestidProp {
  dataTestid?: string;
}
