import { Ref } from 'vue';

export interface IOptionsUseActionTable {
  loader?: Ref<boolean>;
  dateRange?: {
    start: Date;
    end: Date;
  };
}
