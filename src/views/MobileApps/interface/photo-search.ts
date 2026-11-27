export type PhotoObjectType = 'material' | 'detal' | 'cbed' | 'product';

export interface PhotoSearchHit {
  id: number;
  type: PhotoObjectType;
  name: string;
  designation: string | null;
  photo: string;
  similarityPercent?: number;
}

export interface PhotoSearchResult {
  indexed: boolean;
  matches: PhotoSearchHit[];
}

export interface PhotoSearchHistoryEntry {
  id: number;
  createdAt: string;
  matches: PhotoSearchHit[];
}

export interface PhotoSearchHistoryPage {
  rows: PhotoSearchHistoryEntry[];
  nextBeforeId: number | null;
}
