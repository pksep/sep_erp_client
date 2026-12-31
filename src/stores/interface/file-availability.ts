export type FileAvailability =
  | { key: string; state: 'available'; contentType: string; size: number }
  | { key: string; state: 'missing' | 'unavailable' };

export type FileAvailabilityReader = (
  bucket: string,
  keys: string[]
) => Promise<FileAvailability[]>;

export interface FileAvailabilityStore {
  session: () => string | null;
  check: (url: string) => Promise<FileAvailability | undefined>;
}
