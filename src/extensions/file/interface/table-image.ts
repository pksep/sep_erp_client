import type { Ref } from 'vue';

export interface ITableImageThumbnailCacheEntry {
  path: string | null;
  expiresAt: number;
}

export interface ITableImageThumbnailRequest {
  promise: Promise<string | null>;
  resolve: (path: string | null) => void;
}

export type FetchTableImageThumbnailPaths = (
  paths: string[]
) => Promise<Record<string, string>>;

export type TableImageThumbnailLoader = (
  path: string,
  sessionKey: string
) => Promise<string | null>;

export interface ITableImageSource {
  source: Ref<string | null>;
  handleError: () => void;
}
