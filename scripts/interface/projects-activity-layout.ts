/** Минимальная геометрия IntersectionObserver для изолированной проверки просмотра. */
export interface IActivityVisibilityEntry {
  isIntersecting: boolean;
  intersectionRatio: number;
  target: { getAttribute: (name: string) => string | null };
}

export interface IActivityVisibilityControls {
  readVisibleEntries: (entries: IActivityVisibilityEntry[]) => void;
  observeVisibleEvents: () => Promise<void>;
}
