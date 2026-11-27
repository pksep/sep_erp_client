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
  historyId?: number;
}

export interface PhotoSearchInput {
  file: File;
  preview: string;
}

export interface PhotoSearchObject {
  id: number;
  name: string;
  designation: string | null;
  description: string | null;
  responsible: string | null;
  characteristics: unknown;
  documents: {
    id: number;
    name: string;
    path: string;
    ava: boolean;
    createdAt: string;
  }[];
}

export interface PhotoSearchCharacteristic {
  name: string;
  value: string;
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
