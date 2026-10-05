// Preview is available only from an explicit local development launch.
export const PARALLEL_ASSIGNMENTS_ENABLED =
  import.meta.env.DEV &&
  import.meta.env.VITE_PARALLEL_ASSIGNMENTS_PREVIEW === 'true';
