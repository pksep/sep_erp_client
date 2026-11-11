export interface IRequestLimiter {
  <T>(request: () => Promise<T>): Promise<T>;
}
