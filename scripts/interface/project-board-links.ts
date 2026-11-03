import type { LocationQuery } from 'vue-router';

export interface IBoardLinkTestMethods {
  getRouteBoardId: () => number | null;
  replaceBoardQuery: () => Promise<void>;
  openBoardFromRoute: () => Promise<void>;
}

export interface IBoardLinkTestRecord {
  id: number;
  projectId: number;
  deletedAt?: string;
}

export interface IBoardLinkTestHarness extends IBoardLinkTestMethods {
  route: { query: LocationQuery };
  projectId: { value: number };
  selectedBoardId: { value: number | null };
  boards: { value: IBoardLinkTestRecord[] };
  props: { modalOnly: boolean };
  state: { isInitialLoading: boolean };
  isResolvingBoardLink: { value: boolean };
  messages: string[];
  calls: string[];
  filterState: { archive: string };
  api: {
    fetchBoard: (
      id: number
    ) => Promise<{ ok: boolean; data: IBoardLinkTestRecord | null }>;
  };
}
