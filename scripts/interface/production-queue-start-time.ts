import type { Ref } from 'vue';

export interface IQueueStartTimeSaveReply {
  time: string;
}

export interface IQueueStartTimeTestHarness {
  date: Ref<Date | null>;
  params: { userId: string; equipmentId: string };
  requests: unknown[][];
  messages: string[];
  save: () => Promise<void>;
  reply: (time: string) => void;
}
