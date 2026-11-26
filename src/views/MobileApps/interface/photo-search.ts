export type PhotoObjectType = 'material' | 'detal' | 'cbed' | 'product';

export interface PhotoSearchHit {
  id: number;
  type: PhotoObjectType;
  name: string;
  designation: string | null;
  photo: string;
}

export interface PhotoSearchResult {
  indexed: boolean;
  matches: PhotoSearchHit[];
}
